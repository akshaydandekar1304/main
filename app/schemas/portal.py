from datetime import date, datetime
from typing import Literal
from urllib.parse import urlparse

from pydantic import (
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    TypeAdapter,
    field_validator,
    model_validator,
)


class PortalUserCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    handle: str = Field(min_length=2, max_length=31)
    phone: str = Field(min_length=7, max_length=24)

    @field_validator("name", "email", "handle", "phone", mode="before")
    @classmethod
    def trim_text(cls, value):
        return value.strip() if isinstance(value, str) else value

    @field_validator("handle")
    @classmethod
    def normalize_handle(cls, value: str) -> str:
        handle = "@" + value.lstrip("@").lower()
        if not handle[1:].replace("_", "").replace(".", "").isalnum():
            raise ValueError("Username may contain letters, numbers, underscores, and periods")
        return handle

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, value: str) -> str:
        if not all(character.isdigit() or character in "+()- " for character in value):
            raise ValueError("Phone number contains unsupported characters")
        if sum(character.isdigit() for character in value) < 7:
            raise ValueError("Phone number must contain at least 7 digits")
        return value


class PortalUserUpdate(BaseModel):
    enabled: bool


class PortalCustomer(BaseModel):
    model_config = ConfigDict(extra="allow")

    id: int = Field(gt=0)
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    phone: str = Field(min_length=7, max_length=24)
    handle: str = Field(min_length=2, max_length=31)


class PortalSaleWrite(BaseModel):
    model_config = ConfigDict(extra="ignore")

    transactionId: str | None = Field(default=None, min_length=1, max_length=200)
    customer: PortalCustomer
    product: str = Field(min_length=2, max_length=200)
    type: str = Field(min_length=2, max_length=80)
    date: str = Field(min_length=10, max_length=40)
    expiry: str = Field(min_length=10, max_length=40)
    earnings: float = Field(ge=0)
    startDate: str | None = None
    aadhaarImageUrl: str | None = None
    refundStatus: str | None = None
    remark: str | None = Field(default=None, max_length=2000)
    enabled: bool | None = None
    invoiceEnabled: bool | None = None

    @field_validator("product", "type")
    @classmethod
    def trim_required_text(cls, value: str) -> str:
        normalized = value.strip()
        if not normalized:
            raise ValueError("This field cannot be blank")
        return normalized

    @field_validator("expiry")
    @classmethod
    def validate_expiry(cls, value: str) -> str:
        normalized = value.strip()
        try:
            date.fromisoformat(normalized) if len(normalized) == 10 else datetime.fromisoformat(normalized)
        except ValueError as error:
            raise ValueError("Expiry must be a valid ISO date or date and time") from error
        return normalized

    @field_validator("date")
    @classmethod
    def validate_date(cls, value: str) -> str:
        normalized = value.strip()
        try:
            datetime.fromisoformat(normalized.replace("Z", "+00:00"))
        except ValueError as error:
            raise ValueError("Date must be a valid ISO date or date and time") from error
        return normalized


class CouponWrite(BaseModel):
    model_config = ConfigDict(extra="ignore")

    enabled: bool = True
    showCountdown: bool = False
    emails: str = ""
    discount: float = Field(gt=0)
    kind: Literal["percent", "fixed"]
    products: str = Field(min_length=1, max_length=2000)
    code: str = Field(min_length=2, max_length=100)
    affiliateUrl: str = ""
    expires: str = Field(min_length=10, max_length=40)

    @field_validator("emails", "products", "code", "affiliateUrl", "expires", mode="before")
    @classmethod
    def trim_strings(cls, value):
        return value.strip() if isinstance(value, str) else value

    @field_validator("code")
    @classmethod
    def validate_code(cls, value: str) -> str:
        if not value or any(character.isspace() for character in value):
            raise ValueError("Coupon code cannot be blank or contain spaces")
        return value

    @field_validator("emails")
    @classmethod
    def validate_emails(cls, value: str) -> str:
        email_adapter = TypeAdapter(EmailStr)
        for email in filter(None, (part.strip() for part in value.split(","))):
            email_adapter.validate_python(email)
        return value

    @field_validator("expires")
    @classmethod
    def validate_expiry(cls, value: str) -> str:
        try:
            datetime.fromisoformat(value)
        except ValueError as error:
            raise ValueError("Expiry must be a valid ISO date or date and time") from error
        return value

    @field_validator("affiliateUrl")
    @classmethod
    def validate_affiliate_url(cls, value: str) -> str:
        if value and urlparse(value).scheme.lower() not in {"http", "https"}:
            raise ValueError("Affiliate URL must begin with http:// or https://")
        if value and not urlparse(value).netloc:
            raise ValueError("Affiliate URL must include a host name")
        return value

    @model_validator(mode="after")
    def validate_discount(self):
        if self.kind == "percent" and self.discount > 100:
            raise ValueError("Percentage discounts cannot exceed 100")
        return self
