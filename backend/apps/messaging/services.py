"""Сервис сообщений."""
from django.db.models import Q

from apps.notifications.models import Notification
from apps.notifications.services import create_notification

from .models import Conversation, Message


def get_or_create_conversation(listing, buyer, seller) -> Conversation:
    """Получить или создать диалог по объявлению."""
    conv, created = Conversation.objects.get_or_create(
        listing=listing,
        buyer=buyer,
        defaults={"seller": seller},
    )
    if not created and conv.seller_id != seller.id:
        conv.seller = seller
        conv.save(update_fields=["seller", "updated_at"])
    return conv


def send_message(conversation: Conversation, sender, body: str) -> Message:
    """Отправить сообщение и уведомить получателя."""
    msg = Message.objects.create(conversation=conversation, sender=sender, body=body.strip())
    conversation.save(update_fields=["updated_at"])
    recipient = conversation.seller if sender.id == conversation.buyer_id else conversation.buyer
    if recipient.id != sender.id:
        create_notification(
            recipient,
            title="Новое сообщение",
            body=body[:200],
            ntype=Notification.Type.MESSAGE,
            i18n_key="notification.new_message",
            params={"conversation_id": conversation.id},
            listing=conversation.listing,
        )
    return msg


def mark_conversation_read(conversation: Conversation, reader) -> int:
    """Отметить входящие сообщения прочитанными."""
    return conversation.messages.filter(is_read=False).exclude(sender=reader).update(is_read=True)


def unread_count_for_user(user) -> int:
    """Количество непрочитанных сообщений."""
    conv_ids = Conversation.objects.filter(Q(buyer=user) | Q(seller=user)).values_list("id", flat=True)
    return Message.objects.filter(conversation_id__in=conv_ids, is_read=False).exclude(sender=user).count()
