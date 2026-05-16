"""API аналитики."""
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAdminUser, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.common.utils import hash_ip

from .models import AnalyticsEvent, DailyPlatformMetric
from .serializers import (
    AnalyticsEventCreateSerializer,
    AnalyticsEventSerializer,
    DailyPlatformMetricSerializer,
)
from .services import compute_daily_metrics, get_platform_dashboard, track_event


class TrackEventView(APIView):
    """Публичная запись события (с ограничением типов)."""

    permission_classes = [AllowAny]

    ALLOWED_PUBLIC = {
        AnalyticsEvent.EventType.PAGE_VIEW,
        AnalyticsEvent.EventType.LISTING_VIEW,
        AnalyticsEvent.EventType.SEARCH,
    }

    def post(self, request):
        ser = AnalyticsEventCreateSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        event_type = ser.validated_data["event_type"]
        if event_type not in self.ALLOWED_PUBLIC:
            return Response({"detail": "Тип события не разрешён."}, status=status.HTTP_400_BAD_REQUEST)
        ip = request.META.get("REMOTE_ADDR")
        event = track_event(
            event_type,
            user=request.user if request.user.is_authenticated else None,
            listing_id=ser.validated_data.get("listing_id"),
            channel=ser.validated_data.get("channel", AnalyticsEvent.Channel.WEB),
            session_id=ser.validated_data.get("session_id", ""),
            ip_hash=hash_ip(ip),
            user_agent=request.META.get("HTTP_USER_AGENT", "")[:500],
            metadata=ser.validated_data.get("metadata"),
        )
        return Response(AnalyticsEventSerializer(event).data, status=status.HTTP_201_CREATED)


class AnalyticsDashboardView(APIView):
    """Расширенная статистика платформы."""

    permission_classes = [AllowAny]

    def get(self, request):
        data = get_platform_dashboard()
        latest = data.pop("latest_daily_metric", None)
        payload = {
            "active_listings": data["active_listings"],
            "total_users": data["total_users"],
            "events_last_7_days": data["events_last_7_days"],
        }
        if latest:
            payload["daily"] = DailyPlatformMetricSerializer(latest).data
        return Response(payload)


class DailyMetricViewSet(viewsets.ReadOnlyModelViewSet):
    """Дневные метрики (только для администраторов)."""

    queryset = DailyPlatformMetric.objects.all()
    serializer_class = DailyPlatformMetricSerializer
    permission_classes = [IsAdminUser]

    @action(detail=False, methods=["post"])
    def recompute(self, request):
        """Пересчитать метрики за сегодня."""
        metric = compute_daily_metrics()
        return Response(DailyPlatformMetricSerializer(metric).data)


class AnalyticsEventViewSet(viewsets.ReadOnlyModelViewSet):
    """Просмотр событий (админ)."""

    queryset = AnalyticsEvent.objects.select_related("user").order_by("-created_at")[:500]
    serializer_class = AnalyticsEventSerializer
    permission_classes = [IsAdminUser]
