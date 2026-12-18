from fastapi import APIRouter, Depends, HTTPException, status

from app.api.deps import get_db, require_roles
from app.db.documents import next_id, now_utc, public_document
from app.models.course import CourseType
from app.models.enrollment import EnrollmentStatus
from app.models.user import User, UserRole
from app.schemas.enrollment import EnrollmentCreate, EnrollmentPublic, StudentEnrollmentCreate

router = APIRouter()


def _public(document: dict) -> dict:
    return public_document(document)


@router.post("", response_model=EnrollmentPublic, status_code=status.HTTP_201_CREATED)
def create_enrollment(payload: EnrollmentCreate,
    current_user: User = Depends(require_roles(UserRole.ADMIN, UserRole.ORGANIZATION)), db=Depends(get_db)):
    student = db.users.find_one({"id": payload.student_id, "role": UserRole.STUDENT.value})
    if student is None:
        raise HTTPException(status_code=404, detail="Student not found")
    course = db.courses.find_one({"id": payload.course_id})
    if course is None:
        raise HTTPException(status_code=404, detail="Course not found")
    if current_user.role == UserRole.ORGANIZATION and course["educator_id"] != current_user.id:
        raise HTTPException(status_code=403, detail="You can only record enrollments for your own courses")
    if db.enrollments.find_one({"student_id": payload.student_id, "course_id": payload.course_id}):
        raise HTTPException(status_code=409, detail="Student is already enrolled in this course")
    enrollment = {"id": next_id("enrollments"), **payload.model_dump(),
                  "status": payload.status.value, "created_at": now_utc()}
    db.enrollments.insert_one(enrollment)
    return _public(enrollment)


@router.get("/mine", response_model=list[EnrollmentPublic])
def my_enrollments(current_user: User = Depends(require_roles(UserRole.STUDENT)), db=Depends(get_db)):
    return [_public(row) for row in db.enrollments.find({"student_id": current_user.id}).sort("created_at", -1)]


@router.post("/mine", response_model=EnrollmentPublic, status_code=status.HTTP_201_CREATED)
def enroll_in_free_course(payload: StudentEnrollmentCreate,
    current_user: User = Depends(require_roles(UserRole.STUDENT)), db=Depends(get_db)):
    course = db.courses.find_one({"id": payload.course_id})
    if course is None:
        raise HTTPException(status_code=404, detail="Course not found")
    if course["course_type"] != CourseType.FREE.value:
        raise HTTPException(status_code=402, detail="Checkout is not available yet for paid courses")
    existing = db.enrollments.find_one({"student_id": current_user.id, "course_id": course["id"]})
    if existing:
        return _public(existing)
    enrollment = {"id": next_id("enrollments"), "student_id": current_user.id,
                  "course_id": course["id"], "amount": 0.0,
                  "status": EnrollmentStatus.COMPLETED.value, "created_at": now_utc()}
    db.enrollments.insert_one(enrollment)
    return _public(enrollment)
