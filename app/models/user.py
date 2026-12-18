from enum import Enum
from types import SimpleNamespace


class User(SimpleNamespace):
    """Runtime view of a MongoDB user document."""


class UserRole(str, Enum):
    STUDENT = "student"
    EDUCATOR = "educator"
    ORGANIZATION = "organization"
    ADMIN = "admin"
