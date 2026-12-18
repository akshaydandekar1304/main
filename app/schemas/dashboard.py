from datetime import date
from typing import Literal

from pydantic import BaseModel


class MetricComparison(BaseModel):
    current: int | float
    previous: int | float


class DashboardPoint(BaseModel):
    label: str
    value: int | float


class DashboardResponse(BaseModel):
    period: Literal ["daily", "weekly", "monthly", "custom"]
    start_date: date
    end_date: date
    analysis: Literal["sales", "enrollments", "courses"]
    students: MetricComparison
    sales_volume: MetricComparison
    revenue: MetricComparison
    chart: list[DashboardPoint]
