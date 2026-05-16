from django.urls import include, path

from .views import HealthView, PlatformStatsView

urlpatterns = [
    path("health/", HealthView.as_view(), name="health"),
    path("stats/", PlatformStatsView.as_view(), name="platform-stats"),
    path("auth/", include("apps.accounts.urls")),
    path("geo/", include("apps.geo.urls")),
    path("listings/", include("apps.listings.urls")),
    path("favorites/", include("apps.favorites.urls")),
    path("notifications/", include("apps.notifications.urls")),
    path("messages/", include("apps.messaging.urls")),
    path("reviews/", include("apps.reviews.urls")),
    path("analytics/", include("apps.analytics.urls")),
    path("subscriptions/", include("apps.subscriptions.urls")),
    path("reports/", include("apps.reports.urls")),
    path("audit/", include("apps.audit.urls")),
    path("payments/", include("apps.payments.urls")),
    path("moderation/", include("apps.moderation.urls")),
    path("preferences/", include("apps.preferences.urls")),
]
