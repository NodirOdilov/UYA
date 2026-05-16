from rest_framework import serializers

from .models import ListingReport


class ListingReportSerializer(serializers.ModelSerializer):
    reporter_email = serializers.EmailField(source="reporter.email", read_only=True)
    listing_title = serializers.CharField(source="listing.title", read_only=True)

    class Meta:
        model = ListingReport
        fields = [
            "id",
            "listing",
            "listing_title",
            "reporter",
            "reporter_email",
            "reason",
            "description",
            "status",
            "moderator_note",
            "created_at",
        ]
        read_only_fields = ["reporter", "status", "moderator_note", "created_at"]


class ListingReportModeratorSerializer(serializers.ModelSerializer):
    class Meta:
        model = ListingReport
        fields = ["status", "moderator_note"]
