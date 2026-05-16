from rest_framework import serializers

from apps.listings.serializers import ListingListSerializer

from .models import ModerationAction, ModerationQueue


class ModerationQueueSerializer(serializers.ModelSerializer):
    listing = ListingListSerializer(read_only=True)
    assigned_to_email = serializers.EmailField(source="assigned_to.email", read_only=True)

    class Meta:
        model = ModerationQueue
        fields = [
            "id",
            "listing",
            "priority",
            "state",
            "assigned_to",
            "assigned_to_email",
            "notes",
            "created_at",
        ]


class ModerationActionSerializer(serializers.ModelSerializer):
    moderator_email = serializers.EmailField(source="moderator.email", read_only=True)

    class Meta:
        model = ModerationAction
        fields = [
            "id",
            "listing",
            "moderator",
            "moderator_email",
            "action",
            "previous_status",
            "new_status",
            "comment",
            "created_at",
        ]


class ModerationDecisionSerializer(serializers.Serializer):
    """Тело запроса решения модератора."""

    comment = serializers.CharField(required=False, allow_blank=True, max_length=2000)
