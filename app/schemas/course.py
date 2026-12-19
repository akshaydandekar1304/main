from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field, model_validator
from app.models.course import CourseType


class CourseCreate(BaseModel):
    title: str = Field(min_length=3, max_length=200)
    description: str | None = None
    category: str = Field(default="General", min_length=2, max_length=80)
    level: str = Field(default="All levels", min_length=2, max_length=40)
    duration_hours: int = Field(default=0, ge=0, le=10000)
    lesson_count: int = Field(default=0, ge=0, le=10000)
    rating: float = Field(default=4.8, ge=0, le=5)
    instructor_name: str = Field(default="EduConnect Educator", min_length=2, max_length=120)
    featured: bool = False
    course_type: CourseType
    price: float = Field(default=0, ge=0)

    @model_validator(mode="after")
    def validate_price(self):
        if self.course_type == CourseType.FREE and self.price != 0:
            raise ValueError("Free courses must have a price of 0")
        if self.course_type == CourseType.PAID and self.price <= 0:
            raise ValueError("Paid courses must have a price greater than 0")
        return self


class CoursePublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: str | None
    category: str
    level: str
    duration_hours: int
    lesson_count: int
    rating: float
    instructor_name: str
    featured: bool
    course_type: CourseType
    price: float
    educator_id: int | None
    created_at: datetime
