from datetime import datetime, timezone
from enum import Enum
from sqlalchemy import DateTime, Enum as SQLEnum, ForeignKey, Integer, Numeric, String, Text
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
