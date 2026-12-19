from fastapi import APIRouter, Depends, HTTPException, status

from app.api.deps import get_db, require_roles
from app.db.documents import next_id, now_utc, public_document
from app.models.user import User, UserRole
from app.schemas.course import CourseCreate, CoursePublic

router = APIRouter()


def _course_doc(document: dict) -> dict:
    result = public_document(document)
    result["price"] = float(result["price"])
    result["rating"] = float(result["rating"])
    return result


@router.post("", response_model=CoursePublic, status_code=status.HTTP_201_CREATED)
def create_course(payload: CourseCreate,
    current_user: User = Depends(require_roles(UserRole.EDUCATOR, UserRole.ORGANIZATION)), db=Depends(get_db)):
    course = {"id": next_id("courses"), **payload.model_dump(), "course_type": payload.course_type.value,
              "price": float(payload.price), "rating": float(payload.rating),
              "educator_id": current_user.id, "created_at": now_utc()}
    db.courses.insert_one(course)
    return _course_doc(course)


@router.get("", response_model=list[CoursePublic])
def list_courses(db=Depends(get_db)):
    return [_course_doc(row) for row in db.courses.find().sort("created_at", -1)]


@router.get("/mine/created", response_model=list[CoursePublic])
def my_courses(current_user: User = Depends(require_roles(UserRole.EDUCATOR, UserRole.ORGANIZATION)), db=Depends(get_db)):
    return [_course_doc(row) for row in db.courses.find({"educator_id": current_user.id}).sort("created_at", -1)]


@router.get("/{course_id}", response_model=CoursePublic)
def get_course(course_id: int, db=Depends(get_db)):
    course = db.courses.find_one({"id": course_id})
    if course is None:
        raise HTTPException(status_code=404, detail="Course not found")
    return _course_doc(course)
