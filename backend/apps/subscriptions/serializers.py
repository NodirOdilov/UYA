from rest_framework import serializers

from .models import SavedSearch, SearchAlertLog


class SavedSearchSerializer(serializers.ModelSerializer):
    class Meta:
        model = SavedSearch
        fields = [
            "id",
            "name",
            "filters",
            "notify_email",
            "notify_push",
            "notify_telegram",
            "is_active",
            "last_notified_at",
            "matches_count",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["last_notified_at", "matches_count", "created_at", "updated_at"]


class SearchAlertLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = SearchAlertLog
        fields = "__all__"
        read_only_fields = fields
