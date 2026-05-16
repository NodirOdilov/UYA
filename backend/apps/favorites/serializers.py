from rest_framework import serializers

from apps.listings.serializers import ListingListSerializer

from .models import Favorite


class FavoriteSerializer(serializers.ModelSerializer):
    listing = ListingListSerializer(read_only=True)
    listing_id = serializers.IntegerField(write_only=True)

    class Meta:
        model = Favorite
        fields = ("id", "listing", "listing_id", "created_at")
        read_only_fields = ("id", "created_at")

    def create(self, validated_data):
        listing_id = validated_data.pop("listing_id")
        validated_data["listing_id"] = listing_id
        validated_data["user"] = self.context["request"].user
        return super().create(validated_data)
