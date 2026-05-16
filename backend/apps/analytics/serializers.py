from rest_framework import serializers

from .models import AnalyticsEvent, DailyPlatformMetric


class AnalyticsEventSerializer(serializers.ModelSerializer):
    class Meta:
        model = AnalyticsEvent
        fields = [
            "id",
            "event_type",
            "channel",
            "listing_id",
            "session_id",
            "metadata",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]


class AnalyticsEventCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = AnalyticsEvent
        fields = ["event_type", "channel", "listing_id", "session_id", "metadata"]


class DailyPlatformMetricSerializer(serializers.ModelSerializer):
    class Meta:
        model = DailyPlatformMetric
        fields = "__all__"
