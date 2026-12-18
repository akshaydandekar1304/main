from fastapi import APIRouter
from app.api.v1.endpoints import auth, courses, dashboard, enrollments, portal_data

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(courses.router, prefix="/courses", tags=["Courses"])
api_router.include_router(dashboard.router, prefix="/dashboard", tags=["Dashboard"])
api_router.include_router(enrollments.router, prefix="/enrollments", tags=["Enrollments"])
api_router.include_router(portal_data.router, prefix="/portal", tags=["Portal data"])
