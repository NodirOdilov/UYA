from django.contrib import admin

from .models import UserPreference


@admin.register(UserPreference)
class UserPreferenceAdmin(admin.ModelAdmin):
    list_display = ("user", "language", "theme", "email_notifications", "updated_at")
    list_filter = ("language", "theme")
    raw_id_fields = ("user",)
