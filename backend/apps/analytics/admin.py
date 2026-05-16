from django.contrib import admin

from .models import AnalyticsEvent, DailyPlatformMetric


@admin.register(AnalyticsEvent)
class AnalyticsEventAdmin(admin.ModelAdmin):
    list_display = ("id", "event_type", "channel", "user", "listing_id", "created_at")
    list_filter = ("event_type", "channel", "created_at")
    search_fields = ("session_id", "ip_hash")
    readonly_fields = ("created_at", "updated_at")


@admin.register(DailyPlatformMetric)
class DailyPlatformMetricAdmin(admin.ModelAdmin):
    list_display = ("date", "total_users", "active_listings", "total_searches", "computed_at")
    ordering = ("-date",)
