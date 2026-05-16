"""Сервис пользователей."""
from django.contrib.auth import get_user_model
from django.db.models import Count

from apps.favorites.models import Favorite
from apps.listings.models import Listing
from apps.messaging.models import Conversation
from apps.notifications.models import Notification
from apps.preferences.services import get_or_create_preferences

User = get_user_model()


def register_user(*, email: str, password: str, first_name: str, last_name: str, **extra) -> User:
    """Создать пользователя и настройки по умолчанию."""
    user = User.objects.create_user(
        email=email.lower(),
        password=password,
        first_name=first_name,
        last_name=last_name,
        **extra,
    )
    get_or_create_preferences(user)
    return user


def deactivate_user(user: User) -> User:
    """Деактивировать аккаунт (мягкое удаление)."""
    user.is_active = False
    user.save(update_fields=["is_active", "updated_at"])
    Listing.objects.filter(owner=user, status=Listing.Status.ACTIVE).update(
        status=Listing.Status.EXPIRED
    )
    return user


def get_user_dashboard(user: User) -> dict:
    """Сводка личного кабинета."""
    listings = Listing.objects.filter(owner=user)
    return {
        "profile": {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "role": user.role,
            "city": user.city,
        },
        "listings": {
            "total": listings.count(),
            "active": listings.filter(status=Listing.Status.ACTIVE).count(),
            "in_review": listings.filter(status=Listing.Status.REVIEW).count(),
        },
        "favorites_count": Favorite.objects.filter(user=user).count(),
        "unread_notifications": Notification.objects.filter(user=user, is_read=False).count(),
        "conversations_count": Conversation.objects.filter(buyer=user).count()
        + Conversation.objects.filter(seller=user).count(),
    }
