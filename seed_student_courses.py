"""Idempotently seed the student-facing catalog with demo courses."""
from sqlalchemy import select

from app.db.session import SessionLocal
# Import the metadata module first; it registers all ORM models for this app.
import app.db.base  # noqa: F401,E402
from app.models.course import Course, CourseType
from app.models.user import User, UserRole


COURSES = [
    dict(title="UPSC CSE 2027: General Studies Foundation", description="A structured foundation in polity, history, geography, economy, and environment with weekly revision plans and practice questions.", category="UPSC", level="Beginner", duration_hours=120, lesson_count=186, rating=4.9, instructor_name="Aarav Sharma", featured=True, course_type=CourseType.PAID, price=7999),
    dict(title="UPSC Prelims: Current Affairs Essentials", description="Concise monthly current-affairs lessons, concept notes, and practice quizzes to build a consistent prelims routine.", category="UPSC", level="All levels", duration_hours=12, lesson_count=24, rating=4.8, instructor_name="Meera Iyer", featured=True, course_type=CourseType.FREE, price=0),
    dict(title="JEE Physics: Mechanics & Thermodynamics", description="Build problem-solving confidence with clear concept classes, worked examples, and chapter-wise practice.", category="JEE", level="Intermediate", duration_hours=84, lesson_count=132, rating=4.9, instructor_name="Rohan Mehta", featured=True, course_type=CourseType.PAID, price=5499),
    dict(title="NEET Biology: Complete NCERT Revision", description="A systematic walkthrough of high-yield NCERT biology topics, diagrams, recall techniques, and exam-style questions.", category="NEET", level="All levels", duration_hours=96, lesson_count=148, rating=4.8, instructor_name="Dr. Kavya Nair", featured=False, course_type=CourseType.PAID, price=6999),
    dict(title="SSC CGL Quantitative Aptitude", description="Strengthen arithmetic, algebra, and data interpretation through short lessons and timed practice sets.", category="SSC", level="Beginner", duration_hours=52, lesson_count=88, rating=4.7, instructor_name="Vikram Singh", featured=False, course_type=CourseType.PAID, price=2499),
    dict(title="Banking PO: Reasoning & Quant Basics", description="Practice the core reasoning and quantitative aptitude patterns used in banking prelims, with a weekly study plan.", category="Banking", level="Beginner", duration_hours=45, lesson_count=72, rating=4.7, instructor_name="Ananya Rao", featured=False, course_type=CourseType.PAID, price=3499),
    dict(title="CBSE Class 12 Mathematics: Core Concepts", description="Understand calculus, vectors, probability, and algebra with board-focused examples and chapter revision.", category="CBSE", level="Intermediate", duration_hours=60, lesson_count=96, rating=4.8, instructor_name="Neel Kapoor", featured=False, course_type=CourseType.PAID, price=2999),
    dict(title="Python Programming for Beginners", description="Write your first programs, work with data, and build small projects through hands-on beginner lessons.", category="Technology", level="Beginner", duration_hours=20, lesson_count=48, rating=4.9, instructor_name="Isha Verma", featured=True, course_type=CourseType.FREE, price=0),
]


def seed() -> None:
    with SessionLocal() as db:
        educator = db.scalar(select(User).where(User.role == UserRole.ADMIN).order_by(User.id))
        if educator is None:
            educator = db.scalar(select(User).order_by(User.id))
        if educator is None:
            raise RuntimeError("Create an admin or educator account before seeding demo courses.")

        created = 0
        updated = 0
        for values in COURSES:
            course = db.scalar(select(Course).where(Course.title == values["title"]))
            if course is None:
                course = Course(**values, educator_id=educator.id)
                db.add(course)
                created += 1
            else:
                for key, value in values.items():
                    setattr(course, key, value)
                updated += 1
        db.commit()
        print(f"Student catalog ready: {created} added, {updated} already present/updated.")


if __name__ == "__main__":
    seed()
