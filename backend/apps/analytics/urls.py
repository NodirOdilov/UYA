from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import AnalyticsDashboardView, AnalyticsEventViewSet, DailyMetricViewSet, TrackEventView

router = DefaultRouter()
router.register("events", AnalyticsEventViewSet, basename="analytics-event")
router.register("daily", DailyMetricViewSet, basename="daily-metric")

urlpatterns = [
    path("track/", TrackEventView.as_view(), name="analytics-track"),
    path("dashboard/", AnalyticsDashboardView.as_view(), name="analytics-dashboard"),
    path("", include(router.urls)),
]
