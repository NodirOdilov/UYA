from django.contrib import admin

from .models import ModerationAction, ModerationQueue


@admin.register(ModerationQueue)
class ModerationQueueAdmin(admin.ModelAdmin):
    list_display = ("id", "listing", "priority", "state", "assigned_to", "created_at")
    list_filter = ("state", "priority")
    raw_id_fields = ("listing", "assigned_to")


@admin.register(ModerationAction)
class ModerationActionAdmin(admin.ModelAdmin):
    list_display = ("id", "listing", "moderator", "action", "new_status", "created_at")
    list_filter = ("action",)
    raw_id_fields = ("listing", "moderator")
