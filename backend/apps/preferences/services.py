"""Сервис настроек пользователя."""
from django.contrib.auth import get_user_model

from .models import UserPreference

User = get_user_model()


def get_or_create_preferences(user) -> UserPreference:
    """Получить или создать настройки для пользователя."""
    prefs, _ = UserPreference.objects.get_or_create(user=user)
    return prefs


def update_preferences(user, data: dict) -> UserPreference:
    """Обновить настройки пользователя."""
    prefs = get_or_create_preferences(user)
    for field, value in data.items():
        if hasattr(prefs, field):
            setattr(prefs, field, value)
    prefs.save()
    return prefs
