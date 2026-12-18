from contextlib import asynccontextmanager
from fastapi import FastAPI
from sqlalchemy import text
from app.core.config import settings
from app.db.base import Base
from app.db.session import engine
from app.api.v1.api import api_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Convenient for local learning. Use Alembic migrations in production.
    Base.metadata.create_all(bind=engine)
    # SQLAlchemy create_all does not extend PostgreSQL enums on an existing database.
    with engine.begin() as connection:
        connection.execute(text("ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'ORGANIZATION'"))
        connection.execute(text("ALTER TABLE courses ADD COLUMN IF NOT EXISTS category VARCHAR(80) NOT NULL DEFAULT 'General'"))
        connection.execute(text("ALTER TABLE courses ADD COLUMN IF NOT EXISTS level VARCHAR(40) NOT NULL DEFAULT 'All levels'"))
        connection.execute(text("ALTER TABLE courses ADD COLUMN IF NOT EXISTS duration_hours INTEGER NOT NULL DEFAULT 0"))
        connection.execute(text("ALTER TABLE courses ADD COLUMN IF NOT EXISTS lesson_count INTEGER NOT NULL DEFAULT 0"))
        connection.execute(text("ALTER TABLE courses ADD COLUMN IF NOT EXISTS rating NUMERIC(2, 1) NOT NULL DEFAULT 4.8"))
        connection.execute(text("ALTER TABLE courses ADD COLUMN IF NOT EXISTS instructor_name VARCHAR(120) NOT NULL DEFAULT 'EduConnect Educator'"))
        connection.execute(text("ALTER TABLE courses ADD COLUMN IF NOT EXISTS featured BOOLEAN NOT NULL DEFAULT FALSE"))
    yield


app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    debug=settings.debug,
    lifespan=lifespan,
)

app.include_router(api_router, prefix=settings.api_v1_prefix)


@app.get("/", tags=["Health"])
def root():
    return {"application": "EduConnect", "message": "API is running"}


@app.get("/health", tags=["Health"])
def health():
    return {"status": "healthy"}


@app.get("/health/database", tags=["Health"])
def database_health():
    with engine.connect() as connection:
        connection.execute(text("SELECT 1"))
    return {"database": "connected"}
