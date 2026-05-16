"""Сериализаторы отзывов."""
from rest_framework import serializers

from .models import ListingReview, OwnerReview


class ListingReviewSerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(source="author.full_name", read_only=True)

    class Meta:
        model = ListingReview
        fields = [
            "id",
            "listing",
            "author",
            "author_name",
            "rating",
            "title",
            "comment",
            "is_approved",
            "created_at",
        ]
        read_only_fields = ["author", "is_approved", "created_at"]


class ListingReviewWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = ListingReview
        fields = ["listing", "rating", "title", "comment"]


class OwnerReviewSerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(source="author.full_name", read_only=True)

    class Meta:
        model = OwnerReview
        fields = ["id", "owner", "author", "author_name", "rating", "comment", "is_approved", "created_at"]
        read_only_fields = ["author", "is_approved", "created_at"]
