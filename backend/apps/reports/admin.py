from django.contrib import admin

from .models import ListingReport


@admin.register(ListingReport)
class ListingReportAdmin(admin.ModelAdmin):
    list_display = ("id", "listing", "reporter", "reason", "status", "created_at")
    list_filter = ("status", "reason", "created_at")
    search_fields = ("listing__title", "reporter__email", "description")
    raw_id_fields = ("listing", "reporter", "resolved_by")
    readonly_fields = ("created_at", "updated_at")
