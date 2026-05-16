"""Сохранённые поиски и уведомления о новых объявлениях."""
from django.conf import settings
from django.db import models

from apps.common.models import TimeStampedModel


class SavedSearch(TimeStampedModel):
    """Сохранённый фильтр поиска пользователя."""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="saved_searches",
        verbose_name="Пользователь",
    )
    name = models.CharField("Название", max_length=200)
    filters = models.JSONField("Фильтры", default=dict)
    notify_email = models.BooleanField("Email-уведомления", default=True)
    notify_push = models.BooleanField("Push-уведомления", default=True)
    notify_telegram = models.BooleanField("Telegram-уведомления", default=False)
    is_active = models.BooleanField("Активна", default=True)
    last_notified_at = models.DateTimeField("Последнее уведомление", null=True, blank=True)
    matches_count = models.PositiveIntegerField("Совпадений за период", default=0)

    class Meta:
        verbose_name = "Сохранённый поиск"
        verbose_name_plural = "Сохранённые поиски"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.name} ({self.user_id})"


class SearchAlertLog(TimeStampedModel):
    """Лог отправленных алертов по сохранённому поиску."""

    saved_search = models.ForeignKey(
        SavedSearch,
        on_delete=models.CASCADE,
        related_name="alert_logs",
        verbose_name="Поиск",
    )
    listings_found = models.PositiveIntegerField("Найдено объявлений", default=0)
    channel = models.CharField("Канал", max_length=20, default="email")
    success = models.BooleanField("Успешно", default=True)
    error_message = models.TextField("Ошибка", blank=True)

    class Meta:
        verbose_name = "Лог алерта"
        verbose_name_plural = "Логи алертов"
        ordering = ["-created_at"]
