from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, model_validator
from app.models.user import UserRole


class UserRegister(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    role: Literal["student", "organization"]
    organization_name: str | None = Field(default=None, min_length=2, max_length=160)

    @model_validator(mode="after")
    def require_organization_name(self):
        if self.role == "organization" and not self.organization_name:
            raise ValueError("Organization name is required for organization registration")
        return self


class UserPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: EmailStr
    role: UserRole
    organization_name: str | None = None
    created_at: datetime
