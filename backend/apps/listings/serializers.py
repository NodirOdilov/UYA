"""Сериализаторы объявлений."""
from django.contrib.auth import get_user_model
from rest_framework import serializers

from apps.accounts.serializers import UserPublicSerializer

from .models import Listing, ListingImage

User = get_user_model()


class ListingImageSerializer(serializers.ModelSerializer):
    url = serializers.SerializerMethodField()

    class Meta:
        model = ListingImage
        fields = ("id", "url", "sort_order", "is_primary", "external_url")

    def get_url(self, obj):
        return obj.url


class ListingListSerializer(serializers.ModelSerializer):
    """Краткая карточка для списка и поиска."""

    type = serializers.CharField(source="property_type", read_only=True)
    maxFloor = serializers.CharField(source="max_floor", read_only=True)
    price = serializers.SerializerMethodField()
    image_url = serializers.SerializerMethodField()
    price_display = serializers.SerializerMethodField()
    owner_name = serializers.SerializerMethodField()
    district = serializers.CharField(source="district_text", read_only=True)
    province = serializers.CharField(source="province_text", read_only=True)
    date = serializers.DateField(source="published_at", read_only=True)

    class Meta:
        model = Listing
        fields = (
            "id",
            "title",
            "type",
            "purpose",
            "price",
            "price_display",
            "currency",
            "rooms",
            "bathrooms",
            "area",
            "floor",
            "maxFloor",
            "district",
            "province",
            "neighborhood",
            "status",
            "views",
            "date",
            "image_url",
            "owner_name",
            "latitude",
            "longitude",
        )

    def get_price(self, obj):
        """Формат как на фронтенде: пробелы между тысячами."""
        return f"{obj.price:,}".replace(",", " ")

    def get_image_url(self, obj):
        img = obj.images.filter(is_primary=True).first() or obj.images.first()
        return img.url if img else ""

    def get_price_display(self, obj):
        return self.get_price(obj)

    def get_owner_name(self, obj):
        return obj.owner.full_name if obj.owner_id else ""


class ListingDetailSerializer(serializers.ModelSerializer):
    """Полная карточка объявления."""

    images = ListingImageSerializer(many=True, read_only=True)
    image_urls = serializers.SerializerMethodField()
    image_url = serializers.SerializerMethodField()
    owner = UserPublicSerializer(read_only=True)
    price = serializers.SerializerMethodField()
    price_display = serializers.SerializerMethodField()
    district = serializers.CharField(source="district_text", read_only=True)
    province = serializers.CharField(source="province_text", read_only=True)
    date = serializers.DateField(source="published_at", read_only=True)
    type = serializers.CharField(source="property_type", read_only=True)
    maxFloor = serializers.CharField(source="max_floor", read_only=True)

    class Meta:
        model = Listing
        fields = (
            "id",
            "title",
            "type",
            "purpose",
            "price",
            "price_display",
            "currency",
            "rooms",
            "bathrooms",
            "area",
            "floor",
            "maxFloor",
            "district",
            "province",
            "neighborhood",
            "address",
            "landmark",
            "metro",
            "condition",
            "furniture",
            "audience",
            "description",
            "amenities",
            "nearby",
            "status",
            "views",
            "date",
            "image_url",
            "image_urls",
            "images",
            "owner",
            "latitude",
            "longitude",
            "created_at",
            "updated_at",
        )

    def get_price(self, obj):
        return f"{obj.price:,}".replace(",", " ")

    def get_image_urls(self, obj):
        return [i.url for i in obj.images.all() if i.url]

    def get_image_url(self, obj):
        urls = self.get_image_urls(obj)
        return urls[0] if urls else ""

    def get_price_display(self, obj):
        return self.get_price(obj)


class ListingWriteSerializer(serializers.ModelSerializer):
    """Создание и редактирование объявления."""

    image_urls = serializers.ListField(
        child=serializers.URLField(), required=False, write_only=True
    )

    class Meta:
        model = Listing
        fields = (
            "title",
            "property_type",
            "purpose",
            "price",
            "currency",
            "rooms",
            "bathrooms",
            "area",
            "floor",
            "max_floor",
            "province_text",
            "district_text",
            "neighborhood",
            "address",
            "landmark",
            "metro",
            "condition",
            "furniture",
            "audience",
            "description",
            "amenities",
            "nearby",
            "latitude",
            "longitude",
            "image_urls",
        )

    def create(self, validated_data):
        urls = validated_data.pop("image_urls", [])
        validated_data["owner"] = self.context["request"].user
        validated_data["status"] = Listing.Status.REVIEW
        listing = super().create(validated_data)
        self._save_images(listing, urls)
        return listing

    def update(self, instance, validated_data):
        urls = validated_data.pop("image_urls", None)
        listing = super().update(instance, validated_data)
        if urls is not None:
            instance.images.all().delete()
            self._save_images(listing, urls)
        return listing

    def _save_images(self, listing, urls):
        for i, url in enumerate(urls[:20]):
            ListingImage.objects.create(
                listing=listing,
                external_url=url,
                sort_order=i,
                is_primary=(i == 0),
            )
