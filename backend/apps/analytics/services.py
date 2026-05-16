"""Сервисный слой аналитики."""
from datetime import date, timedelta

from django.contrib.auth import get_user_model
from django.db.models import Count
from django.utils import timezone

from apps.listings.models import Listing
from apps.messaging.models import Message

from .models import AnalyticsEvent, DailyPlatformMetric

User = get_user_model()


def track_event(
    event_type: str,
    *,
    user=None,
    listing_id=None,
    channel: str = "api",
    session_id: str = "",
    ip_hash: str = "",
    user_agent: str = "",
    metadata: dict | None = None,
) -> AnalyticsEvent:
    """Записать событие аналитики."""
    return AnalyticsEvent.objects.create(
        event_type=event_type,
        channel=channel,
        user=user,
        listing_id=listing_id,
        session_id=session_id[:64],
        ip_hash=ip_hash[:32],
        user_agent=user_agent[:500],
        metadata=metadata or {},
    )


def compute_daily_metrics(for_date: date | None = None) -> DailyPlatformMetric:
    """Пересчитать дневные метрики платформы."""
    target = for_date or timezone.localdate()
    day_start = timezone.make_aware(timezone.datetime.combine(target, timezone.datetime.min.time()))
    day_end = day_start + timedelta(days=1)

    new_users = User.objects.filter(date_joined__gte=day_start, date_joined__lt=day_end).count()
    new_listings = Listing.objects.filter(created_at__gte=day_start, created_at__lt=day_end).count()
    searches = AnalyticsEvent.objects.filter(
        event_type=AnalyticsEvent.EventType.SEARCH,
        created_at__gte=day_start,
        created_at__lt=day_end,
    ).count()
    messages = Message.objects.filter(created_at__gte=day_start, created_at__lt=day_end).count()
    listing_views = AnalyticsEvent.objects.filter(
        event_type=AnalyticsEvent.EventType.LISTING_VIEW,
        created_at__gte=day_start,
        created_at__lt=day_end,
    ).count()

    metric, _ = DailyPlatformMetric.objects.update_or_create(
        date=target,
        defaults={
            "total_users": User.objects.filter(is_active=True).count(),
            "new_users": new_users,
            "active_listings": Listing.objects.filter(status=Listing.Status.ACTIVE).count(),
            "new_listings": new_listings,
            "total_searches": searches,
            "total_messages": messages,
            "total_listing_views": listing_views,
        },
    )
    return metric


def get_platform_dashboard() -> dict:
    """Сводка для публичного и админского дашборда."""
    today = timezone.localdate()
    week_ago = today - timedelta(days=7)
    events_week = (
        AnalyticsEvent.objects.filter(created_at__date__gte=week_ago)
        .values("event_type")
        .annotate(count=Count("id"))
    )
    return {
        "active_listings": Listing.objects.filter(status=Listing.Status.ACTIVE).count(),
        "total_users": User.objects.filter(is_active=True).count(),
        "events_last_7_days": {row["event_type"]: row["count"] for row in events_week},
        "latest_daily_metric": DailyPlatformMetric.objects.filter(date__gte=week_ago).order_by("-date").first(),
    }
