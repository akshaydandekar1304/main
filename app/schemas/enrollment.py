from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.models.enrollment import EnrollmentStatus


class EnrollmentCreate(BaseModel):
    student_id: int = Field(gt=0)
    course_id: int = Field(gt=0)
    amount: float = Field(ge=0)
    status: EnrollmentStatus = EnrollmentStatus.COMPLETED


class StudentEnrollmentCreate(BaseModel):
    course_id: int = Field(gt=0)


class EnrollmentPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    student_id: int
    course_id: int
    amount: float
    status: EnrollmentStatus
    created_at: datetime
