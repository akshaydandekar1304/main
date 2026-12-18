from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.api.deps import get_current_user, get_db, require_roles
from app.models.course import Course
from app.models.user import User, UserRole
from app.schemas.course import CourseCreate, CoursePublic

router = APIRouter()


@router.post("", response_model=CoursePublic, status_code=status.HTTP_201_CREATED)
def create_course(
    payload: CourseCreate,
    current_user: User = Depends(require_roles(UserRole.EDUCATOR, UserRole.ORGANIZATION)),
    db: Session = Depends(get_db),
):
    course = Course(
        title=payload.title,
        description=payload.description,
        category=payload.category,
        level=payload.level,
        duration_hours=payload.duration_hours,
        lesson_count=payload.lesson_count,
        rating=payload.rating,
        instructor_name=payload.instructor_name,
        featured=payload.featured,
        course_type=payload.course_type,
        price=payload.price,
        educator_id=current_user.id,
    )
    db.add(course)
    db.commit()
    db.refresh(course)
    return course


@router.get("", response_model=list[CoursePublic])
def list_courses(db: Session = Depends(get_db)):
    return list(db.scalars(select(Course).order_by(Course.created_at.desc())).all())


@router.get("/{course_id}", response_model=CoursePublic)
def get_course(course_id: int, db: Session = Depends(get_db)):
    course = db.get(Course, course_id)
    if course is None:
        raise HTTPException(status_code=404, detail="Course not found")
    return course


@router.get("/mine/created", response_model=list[CoursePublic])
def my_courses(
    current_user: User = Depends(require_roles(UserRole.EDUCATOR, UserRole.ORGANIZATION)),
    db: Session = Depends(get_db),
):
    statement = select(Course).where(Course.educator_id == current_user.id)
    return list(db.scalars(statement.order_by(Course.created_at.desc())).all())
