from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db, require_roles
from app.models.course import Course, CourseType
from app.models.enrollment import Enrollment, EnrollmentStatus
from app.models.user import User, UserRole
from app.schemas.enrollment import EnrollmentCreate, EnrollmentPublic, StudentEnrollmentCreate

router = APIRouter()


@router.post("", response_model=EnrollmentPublic, status_code=status.HTTP_201_CREATED)
def create_enrollment(
    payload: EnrollmentCreate,
    current_user: User = Depends(require_roles(UserRole.ADMIN, UserRole.ORGANIZATION)),
    db: Session = Depends(get_db),
):
    student = db.get(User, payload.student_id)
    if student is None or student.role != UserRole.STUDENT:
        raise HTTPException(status_code=404, detail="Student not found")
    course = db.get(Course, payload.course_id)
    if course is None:
        raise HTTPException(status_code=404, detail="Course not found")
    if current_user.role == UserRole.ORGANIZATION and course.educator_id != current_user.id:
        raise HTTPException(status_code=403, detail="You can only record enrollments for your own courses")

    enrollment = Enrollment(**payload.model_dump())
    db.add(enrollment)
    db.commit()
    db.refresh(enrollment)
    return enrollment


@router.get("/mine", response_model=list[EnrollmentPublic])
def my_enrollments(
    current_user: User = Depends(require_roles(UserRole.STUDENT)),
    db: Session = Depends(get_db),
):
    statement = select(Enrollment).where(Enrollment.student_id == current_user.id)
    return list(db.scalars(statement.order_by(Enrollment.created_at.desc())).all())


@router.post("/mine", response_model=EnrollmentPublic, status_code=status.HTTP_201_CREATED)
def enroll_in_free_course(
    payload: StudentEnrollmentCreate,
    current_user: User = Depends(require_roles(UserRole.STUDENT)),
    db: Session = Depends(get_db),
):
    course = db.get(Course, payload.course_id)
    if course is None:
        raise HTTPException(status_code=404, detail="Course not found")
    if course.course_type != CourseType.FREE:
        raise HTTPException(status_code=402, detail="Checkout is not available yet for paid courses")
    existing = db.scalar(select(Enrollment).where(
        Enrollment.student_id == current_user.id,
        Enrollment.course_id == course.id,
    ))
    if existing is not None:
        return existing

    enrollment = Enrollment(
        student_id=current_user.id,
        course_id=course.id,
        amount=0,
        status=EnrollmentStatus.COMPLETED,
    )
    db.add(enrollment)
    db.commit()
    db.refresh(enrollment)
    return enrollment
