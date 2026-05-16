from django.contrib import admin

from .models import SavedSearch, SearchAlertLog


@admin.register(SavedSearch)
class SavedSearchAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "user", "is_active", "matches_count", "last_notified_at")
    list_filter = ("is_active", "notify_email", "notify_telegram")
    search_fields = ("name", "user__email")
    raw_id_fields = ("user",)


@admin.register(SearchAlertLog)
class SearchAlertLogAdmin(admin.ModelAdmin):
    list_display = ("id", "saved_search", "listings_found", "channel", "success", "created_at")
    list_filter = ("success", "channel")
