"""Служебные эндпоинты: health, статистика."""
from django.conf import settings
from django.db import connection
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.core.services.platform import collect_platform_stats
from apps.listings.models import Listing


class HealthView(APIView):
    """Проверка доступности API и БД."""

    permission_classes = [AllowAny]

    def get(self, request):
        db_ok = True
        try:
            connection.ensure_connection()
        except Exception:
            db_ok = False
        return Response(
            {
                "status": "ok" if db_ok else "degraded",
                "service": "uya-api",
                "version": settings.UYA_PLATFORM_VERSION,
                "database": "up" if db_ok else "down",
            }
        )


class PlatformStatsView(APIView):
    """Публичная статистика для лендинга."""

    permission_classes = [AllowAny]

    def get(self, request):
        stats = collect_platform_stats()
        return Response(
            {
                **stats,
                "usd_to_uzs_rate": settings.USD_TO_UZS_RATE,
                "platform_version": settings.UYA_PLATFORM_VERSION,
            }
        )
