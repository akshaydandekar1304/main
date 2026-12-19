import calendar
from datetime import date, datetime, time, timedelta, timezone
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query

from app.api.deps import get_db, require_roles
from app.models.enrollment import EnrollmentStatus
from app.models.user import User, UserRole
from app.schemas.dashboard import DashboardPoint, DashboardResponse, MetricComparison

router = APIRouter()
Period = Literal["daily", "weekly", "monthly", "custom"]
Analysis = Literal["sales", "enrollments", "courses"]


def _period_bounds(period: Period, anchor: date, start_date: date | None, end_date: date | None):
    if period == "daily":
        start_day = end_day = anchor
    elif period == "weekly":
        start_day = anchor - timedelta(days=anchor.weekday())
        end_day = start_day + timedelta(days=6)
    elif period == "monthly":
        start_day = anchor.replace(day=1)
        end_day = anchor.replace(day=calendar.monthrange(anchor.year, anchor.month)[1])
    else:
        start_day, end_day = start_date or anchor, end_date or start_date or anchor
    if start_day > end_day:
        raise HTTPException(status_code=422, detail="start_date must be on or before end_date")
    if (end_day - start_day).days > 366:
        raise HTTPException(status_code=422, detail="Date range cannot exceed 367 days")
    start = datetime.combine(start_day, time.min, tzinfo=timezone.utc)
    end = datetime.combine(end_day + timedelta(days=1), time.min, tzinfo=timezone.utc)
    return start, end, start_day, end_day


def _previous_bounds(period: Period, start_day: date, end_day: date):
    if period == "monthly":
        previous_end = start_day - timedelta(days=1)
        previous_start = previous_end.replace(day=1)
    else:
        duration = end_day - start_day + timedelta(days=1)
        previous_end = start_day - timedelta(days=1)
        previous_start = previous_end - duration + timedelta(days=1)
    return (datetime.combine(previous_start, time.min, tzinfo=timezone.utc),
            datetime.combine(previous_end + timedelta(days=1), time.min, tzinfo=timezone.utc))


def _time_query(start: datetime, end: datetime, **extra):
    return {**extra, "created_at": {"$gte": start, "$lt": end}}


@router.get("", response_model=DashboardResponse)
def get_dashboard(period: Period = Query("daily"), analysis: Analysis = Query("sales"),
    date_value: date = Query(default_factory=date.today, alias="date"), start_date: date | None = None,
    end_date: date | None = None,
    current_user: User = Depends(require_roles(UserRole.ADMIN, UserRole.ORGANIZATION)), db=Depends(get_db)):
    start, end, start_day, end_day = _period_bounds(period, date_value, start_date, end_date)
    previous_start, previous_end = _previous_bounds(period, start_day, end_day)
    is_org = current_user.role == UserRole.ORGANIZATION
    owned_course_ids = [row["id"] for row in db.courses.find({"educator_id": current_user.id}, {"id": 1})]

    def students_between(from_date, to_date):
        query = {"role": UserRole.STUDENT.value, "created_at": {"$gte": from_date, "$lt": to_date}}
        if not is_org:
            return db.users.count_documents(query)
        matched = set()
        for enrollment in db.enrollments.find({"course_id": {"$in": owned_course_ids}}):
            user = db.users.find_one({"id": enrollment["student_id"], **query}, {"id": 1})
            if user:
                matched.add(user["id"])
        return len(matched)

    def enrollments_between(from_date, to_date):
        query = _time_query(from_date, to_date, status=EnrollmentStatus.COMPLETED.value)
        if is_org:
            query["course_id"] = {"$in": owned_course_ids}
        rows = list(db.enrollments.find(query, {"amount": 1}))
        return len(rows), sum(float(row.get("amount", 0)) for row in rows)

    sales, revenue = enrollments_between(start, end)
    old_sales, old_revenue = enrollments_between(previous_start, previous_end)
    interval = timedelta(hours=1) if period == "daily" else timedelta(days=1)
    bucket_count = 24 if period == "daily" else (end_day - start_day).days + 1
    labels = ([f"{hour:02}:00" for hour in range(24)] if period == "daily" else
              [(start_day + timedelta(days=i)).strftime("%d %b") for i in range(bucket_count)])
    bucket_start = start
    values = [0] * bucket_count

    if analysis == "courses":
        query = _time_query(start, end)
        if is_org:
            query["educator_id"] = current_user.id
        rows = db.courses.find(query, {"created_at": 1})
        metric = lambda row: 1
    else:
        query = _time_query(start, end)
        if is_org:
            query["course_id"] = {"$in": owned_course_ids}
        if analysis == "sales":
            query["status"] = EnrollmentStatus.COMPLETED.value
        rows = db.enrollments.find(query, {"created_at": 1, "amount": 1})
        metric = (lambda row: float(row.get("amount", 0))) if analysis == "sales" else (lambda row: 1)

    for row in rows:
        created = row["created_at"]
        if created.tzinfo is None:
            created = created.replace(tzinfo=timezone.utc)
        offset = int((created - bucket_start).total_seconds() // interval.total_seconds())
        if 0 <= offset < bucket_count:
            values[offset] += metric(row)

    return DashboardResponse(period=period, start_date=start_day, end_date=end_day, analysis=analysis,
        students=MetricComparison(current=students_between(start, end), previous=students_between(previous_start, previous_end)),
        sales_volume=MetricComparison(current=sales, previous=old_sales),
        revenue=MetricComparison(current=revenue, previous=old_revenue),
        chart=[DashboardPoint(label=label, value=values[index]) for index, label in enumerate(labels)])
