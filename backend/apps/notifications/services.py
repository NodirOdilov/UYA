"""Сервис уведомлений."""
from django.contrib.auth import get_user_model

from .models import Notification

User = get_user_model()


def create_notification(
    user,
    *,
    title: str,
    body: str = "",
    ntype: str = Notification.Type.INFO,
    i18n_key: str = "",
    params: dict | None = None,
    listing=None,
) -> Notification:
    """Создать уведомление пользователю."""
    return Notification.objects.create(
        user=user,
        type=ntype,
        title=title,
        body=body,
        i18n_key=i18n_key,
        params=params or {},
        related_listing=listing,
    )


def notify_listing_status(owner, listing, event: str) -> Notification:
    """Уведомление о смене статуса объявления."""
    titles = {
        "approved": "Объявление одобрено",
        "rejected": "Объявление отклонено",
    }
    bodies = {
        "approved": f"«{listing.title}» опубликовано в каталоге.",
        "rejected": f"«{listing.title}» не прошло модерацию.",
    }
    return create_notification(
        owner,
        title=titles.get(event, "Статус объявления"),
        body=bodies.get(event, ""),
        ntype=Notification.Type.LISTING,
        i18n_key=f"notification.listing_{event}",
        params={"listing_id": listing.id},
        listing=listing,
    )


def bulk_mark_read(user, notification_ids: list[int] | None = None) -> int:
    """Отметить уведомления прочитанными."""
    qs = Notification.objects.filter(user=user, is_read=False)
    if notification_ids:
        qs = qs.filter(id__in=notification_ids)
    return qs.update(is_read=True)
