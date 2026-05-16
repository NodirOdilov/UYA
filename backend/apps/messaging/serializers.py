from django.contrib.auth import get_user_model
from rest_framework import serializers

from apps.listings.serializers import ListingListSerializer

from .models import Conversation, Message

User = get_user_model()


class MessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.CharField(source="sender.full_name", read_only=True)

    class Meta:
        model = Message
        fields = ("id", "sender", "sender_name", "body", "is_read", "created_at")
        read_only_fields = ("id", "sender", "sender_name", "is_read", "created_at")


class ConversationSerializer(serializers.ModelSerializer):
    listing = ListingListSerializer(read_only=True)
    last_message = serializers.SerializerMethodField()
    unread_count = serializers.SerializerMethodField()

    class Meta:
        model = Conversation
        fields = ("id", "listing", "buyer", "seller", "last_message", "unread_count", "updated_at")
        read_only_fields = fields

    def get_last_message(self, obj):
        msg = obj.messages.order_by("-created_at").first()
        return MessageSerializer(msg).data if msg else None

    def get_unread_count(self, obj):
        user = self.context["request"].user
        return obj.messages.filter(is_read=False).exclude(sender=user).count()


class ConversationCreateSerializer(serializers.Serializer):
    listing_id = serializers.IntegerField()
    message = serializers.CharField(max_length=5000)

    def create(self, validated_data):
        from apps.listings.models import Listing

        user = self.context["request"].user
        listing = Listing.objects.select_related("owner").get(pk=validated_data["listing_id"])
        if listing.owner_id == user.id:
            raise serializers.ValidationError("Нельзя написать самому себе.")
        conv, _ = Conversation.objects.get_or_create(
            listing=listing,
            buyer=user,
            defaults={"seller": listing.owner},
        )
        Message.objects.create(conversation=conv, sender=user, body=validated_data["message"])
        conv.save(update_fields=["updated_at"])
        return conv
