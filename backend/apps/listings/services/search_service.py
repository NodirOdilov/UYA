"""Расширенный поиск объявлений."""
import hashlib
import json

from django.core.cache import cache

from apps.analytics.models import AnalyticsEvent
from apps.analytics.services import track_event

from ..filters import ListingFilter
from ..models import Listing


def build_search_cache_key(params: dict) -> str:
    """Ключ кэша для результатов поиска."""
    raw = json.dumps(sorted(params.items()), sort_keys=True, default=str)
    digest = hashlib.md5(raw.encode("utf-8")).hexdigest()
    return f"uya:search:{digest}"


def advanced_search(params: dict, queryset=None, *, user=None, request=None):
    """
    Поиск с фильтрами и записью события аналитики.
    Возвращает отфильтрованный queryset.
    """
    qs = queryset or Listing.objects.filter(status=Listing.Status.ACTIVE).select_related(
        "owner", "region", "district"
    ).prefetch_related("images")
    filt = ListingFilter(data=params, queryset=qs)
    if filt.is_valid():
        qs = filt.qs
    if params:
        track_event(
            AnalyticsEvent.EventType.SEARCH,
            user=user,
            channel=AnalyticsEvent.Channel.API,
            metadata={"filters": {k: v for k, v in params.items() if v}},
        )
    return qs


def get_cached_search_count(params: dict, ttl: int = 120) -> int | None:
    """Получить количество из кэша (если есть)."""
    key = build_search_cache_key(params) + ":count"
    return cache.get(key)


def set_cached_search_count(params: dict, count: int, ttl: int = 120) -> None:
    key = build_search_cache_key(params) + ":count"
    cache.set(key, count, ttl)
