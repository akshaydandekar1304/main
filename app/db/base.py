from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    pass


# Import models so SQLAlchemy registers their tables on Base.metadata.
from app.models.user import User  # noqa: E402,F401
from app.models.course import Course  # noqa: E402,F401
