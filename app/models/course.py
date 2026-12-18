from datetime import datetime, timezone
from enum import Enum
from sqlalchemy import Boolean, DateTime, Enum as SQLEnum, ForeignKey, Integer, Numeric, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base


class CourseType(str, Enum):
    FREE = "free"
    PAID = "paid"


class Course(Base):
    __tablename__ = "courses"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    title: Mapped[str] = mapped_column(String(200), nullable=False, index=True)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    category: Mapped[str] = mapped_column(String(80), default="General", nullable=False, index=True)
    level: Mapped[str] = mapped_column(String(40), default="All levels", nullable=False)
    duration_hours: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    lesson_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    rating: Mapped[float] = mapped_column(Numeric(2, 1), default=4.8, nullable=False)
    instructor_name: Mapped[str] = mapped_column(String(120), default="EduConnect Educator", nullable=False)
    featured: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    course_type: Mapped[CourseType] = mapped_column(
        SQLEnum(CourseType, name="course_type"), nullable=False
    )
    price: Mapped[float] = mapped_column(Numeric(10, 2), default=0, nullable=False)
    educator_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    educator: Mapped["User"] = relationship(back_populates="courses")
