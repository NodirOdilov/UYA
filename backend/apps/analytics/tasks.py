"""Фоновые задачи аналитики."""
from celery import shared_task

from .services import compute_daily_metrics


@shared_task(name="analytics.compute_daily_metrics")
def compute_daily_metrics_task():
    """Ежедневный пересчёт метрик (Celery Beat)."""
    metric = compute_daily_metrics()
    return {"date": str(metric.date), "active_listings": metric.active_listings}
