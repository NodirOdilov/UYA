"""Персональные настройки и предпочтения пользователя."""
from django.conf import settings
from django.db import models

from apps.common.models import TimeStampedModel


class UserPreference(TimeStampedModel):
    """Настройки интерфейса и уведомлений."""

    class Language(models.TextChoices):
        UZ = "uz", "O'zbek"
        RU = "ru", "Русский"
        EN = "en", "English"

    class Theme(models.TextChoices):
        LIGHT = "light", "Светлая"
        DARK = "dark", "Тёмная"
        SYSTEM = "system", "Системная"

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="preferences",
        verbose_name="Пользователь",
    )
    language = models.CharField(
        "Язык",
        max_length=5,
        choices=Language.choices,
        default=Language.UZ,
    )
    theme = models.CharField(
        "Тема",
        max_length=10,
        choices=Theme.choices,
        default=Theme.SYSTEM,
    )
    email_notifications = models.BooleanField("Email-уведомления", default=True)
    push_notifications = models.BooleanField("Push-уведомления", default=True)
    telegram_notifications = models.BooleanField("Telegram-уведомления", default=False)
    show_phone_to_others = models.BooleanField("Показывать телефон другим", default=False)
    default_search_filters = models.JSONField("Фильтры поиска по умолчанию", default=dict, blank=True)
    marketing_opt_in = models.BooleanField("Маркетинговые рассылки", default=False)

    class Meta:
        verbose_name = "Настройки пользователя"
        verbose_name_plural = "Настройки пользователей"

    def __str__(self):
        return f"Prefs user={self.user_id}"
