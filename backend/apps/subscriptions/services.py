"""Сервис сохранённых поисков."""
from django.utils import timezone

from apps.listings.filters import ListingFilter
from apps.listings.models import Listing
from apps.listings.serializers import ListingListSerializer

from .models import SavedSearch, SearchAlertLog


def run_saved_search_preview(saved: SavedSearch) -> list:
    """Выполнить поиск по сохранённым фильтрам."""
    qs = Listing.objects.filter(status=Listing.Status.ACTIVE).select_related("owner", "region", "district")
    filt = ListingFilter(data=saved.filters, queryset=qs)
    if filt.is_valid():
        qs = filt.qs[:50]
    else:
        qs = qs[:50]
    return ListingListSerializer(qs, many=True).data


def process_saved_search_alerts():
    """Обработать все активные сохранённые поиски (Celery)."""
    processed = 0
    for saved in SavedSearch.objects.filter(is_active=True).select_related("user"):
        results = run_saved_search_preview(saved)
        count = len(results)
        if count > 0:
            SearchAlertLog.objects.create(
                saved_search=saved,
                listings_found=count,
                channel="system",
                success=True,
            )
            saved.matches_count = count
            saved.last_notified_at = timezone.now()
            saved.save(update_fields=["matches_count", "last_notified_at", "updated_at"])
        processed += 1
    return processed
