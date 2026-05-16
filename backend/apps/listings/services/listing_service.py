"""Бизнес-логика объявлений."""
from django.db.models import Avg, Count, F, Q, Sum
from django.utils import timezone

from apps.analytics.models import AnalyticsEvent
from apps.analytics.services import track_event

from ..models import Listing, ListingImage


def create_listing(owner, validated_data: dict, image_urls: list | None = None) -> Listing:
    """Создать объявление со статусом review."""
    data = dict(validated_data)
    urls = image_urls or data.pop("image_urls", [])
    data["owner"] = owner
    data["status"] = Listing.Status.REVIEW
    listing = Listing.objects.create(**data)
    _save_external_images(listing, urls)
    track_event(
        AnalyticsEvent.EventType.LISTING_CREATED,
        user=owner,
        listing_id=listing.id,
        channel=AnalyticsEvent.Channel.API,
        metadata={"purpose": listing.purpose, "property_type": listing.property_type},
    )
    return listing


def publish_listing(listing: Listing, user) -> Listing:
    """Отправить объявление на модерацию."""
    if listing.owner_id != user.id:
        raise PermissionError("Только владелец может публиковать объявление.")
    listing.status = Listing.Status.REVIEW
    listing.save(update_fields=["status", "updated_at"])
    return listing


def archive_listing(listing: Listing, user) -> Listing:
    """Снять объявление с публикации."""
    if listing.owner_id != user.id and not user.is_staff:
        raise PermissionError("Нет прав на архивацию.")
    listing.status = Listing.Status.EXPIRED
    listing.save(update_fields=["status", "updated_at"])
    return listing


def record_listing_view(listing: Listing, viewer=None, request=None) -> int:
    """Увеличить счётчик просмотров и записать событие аналитики."""
    if viewer and listing.owner_id == viewer.id:
        return listing.views
    Listing.objects.filter(pk=listing.pk).update(views=F("views") + 1)
    listing.refresh_from_db(fields=["views"])
    ip_hash = ""
    user_agent = ""
    if request:
        from apps.common.utils import hash_ip

        ip_hash = hash_ip(request.META.get("REMOTE_ADDR"))
        user_agent = (request.META.get("HTTP_USER_AGENT") or "")[:500]
    track_event(
        AnalyticsEvent.EventType.LISTING_VIEW,
        user=viewer,
        listing_id=listing.id,
        channel=AnalyticsEvent.Channel.API,
        ip_hash=ip_hash,
        user_agent=user_agent,
    )
    return listing.views


def get_similar_listings(listing: Listing, limit: int = 8):
    """Похожие объявления по типу, цели и региону."""
    qs = (
        Listing.objects.filter(status=Listing.Status.ACTIVE)
        .exclude(pk=listing.pk)
        .filter(purpose=listing.purpose, property_type=listing.property_type)
    )
    if listing.region_id:
        qs = qs.filter(region_id=listing.region_id)
    elif listing.province_text:
        qs = qs.filter(province_text__icontains=listing.province_text[:50])
    price_uzs = listing.price_uzs
    margin = max(int(price_uzs * 0.3), 500000)
    return (
        qs.filter(price__gte=max(0, price_uzs - margin), price__lte=price_uzs + margin)
        .select_related("owner", "region", "district")
        .prefetch_related("images")[:limit]
    )


def get_owner_statistics(user) -> dict:
    """Статистика объявлений владельца."""
    qs = Listing.objects.filter(owner=user)
    agg = qs.aggregate(
        total=Count("id"),
        active=Count("id", filter=Q(status=Listing.Status.ACTIVE)),
        review=Count("id", filter=Q(status=Listing.Status.REVIEW)),
        views_sum=Sum("views"),
        views_avg=Avg("views"),
    )
    return {
        "total_listings": agg["total"] or 0,
        "active_listings": agg["active"] or 0,
        "in_review": agg["review"] or 0,
        "total_views": agg["views_sum"] or 0,
        "average_views": round(agg["views_avg"] or 0, 1),
    }


def _save_external_images(listing: Listing, urls: list):
    for i, url in enumerate((urls or [])[:20]):
        ListingImage.objects.create(
            listing=listing,
            external_url=url,
            sort_order=i,
            is_primary=(i == 0),
        )
