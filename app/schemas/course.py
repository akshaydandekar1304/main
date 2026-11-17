from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field, model_validator
from app.models.course import CourseType


class CourseCreate(BaseModel):
    title: str = Field(min_length=3, max_length=200)
    description: str | None = None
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
    course_type: CourseType
    price: float
    educator_id: int
    created_at: datetime
