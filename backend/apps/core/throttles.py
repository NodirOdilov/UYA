"""Кастомные лимиты запросов."""
from rest_framework.throttling import AnonRateThrottle, UserRateThrottle


class AuthRateThrottle(AnonRateThrottle):
    """Ограничение для login/register."""

    scope = "auth"


class SearchRateThrottle(AnonRateThrottle):
    """Ограничение для поиска."""

    scope = "search"


class BurstRateThrottle(UserRateThrottle):
    """Кратковременный лимит для авторизованных."""

    scope = "burst"
