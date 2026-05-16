"""События и агрегированная аналитика платформы."""
from django.conf import settings
from django.db import models

from apps.common.models import TimeStampedModel


class AnalyticsEvent(TimeStampedModel):
    """Событие пользователя или системы."""

    class EventType(models.TextChoices):
        PAGE_VIEW = "page_view", "Просмотр страницы"
        LISTING_VIEW = "listing_view", "Просмотр объявления"
        SEARCH = "search", "Поиск"
        FAVORITE = "favorite", "Избранное"
        MESSAGE_SENT = "message_sent", "Сообщение"
        LISTING_CREATED = "listing_created", "Создание объявления"
        AUTH_LOGIN = "auth_login", "Вход"
        AUTH_REGISTER = "auth_register", "Регистрация"

    class Channel(models.TextChoices):
        WEB = "web", "Веб"
        MOBILE = "mobile", "Мобильное"
        TELEGRAM = "telegram", "Telegram"
        API = "api", "API"
        SYSTEM = "system", "Система"

    event_type = models.CharField("Тип", max_length=40, choices=EventType.choices, db_index=True)
    channel = models.CharField("Канал", max_length=20, choices=Channel.choices, default=Channel.API)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="analytics_events",
        verbose_name="Пользователь",
    )
    listing_id = models.PositiveIntegerField("ID объявления", null=True, blank=True, db_index=True)
    session_id = models.CharField("Сессия", max_length=64, blank=True, db_index=True)
    ip_hash = models.CharField("Хэш IP", max_length=32, blank=True)
    user_agent = models.CharField("User-Agent", max_length=500, blank=True)
    metadata = models.JSONField("Метаданные", default=dict, blank=True)

    class Meta:
        verbose_name = "Событие аналитики"
        verbose_name_plural = "События аналитики"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["event_type", "-created_at"]),
            models.Index(fields=["channel", "-created_at"]),
        ]

    def __str__(self):
        return f"{self.event_type} @ {self.created_at}"


class DailyPlatformMetric(models.Model):
    """Агрегированные метрики за день."""

    date = models.DateField("Дата", unique=True)
    total_users = models.PositiveIntegerField("Всего пользователей", default=0)
    new_users = models.PositiveIntegerField("Новых пользователей", default=0)
    active_listings = models.PositiveIntegerField("Активных объявлений", default=0)
    new_listings = models.PositiveIntegerField("Новых объявлений", default=0)
    total_searches = models.PositiveIntegerField("Поисковых запросов", default=0)
    total_messages = models.PositiveIntegerField("Сообщений", default=0)
    total_listing_views = models.PositiveIntegerField("Просмотров объявлений", default=0)
    metadata = models.JSONField("Дополнительно", default=dict, blank=True)
    computed_at = models.DateTimeField("Рассчитано", auto_now=True)

    class Meta:
        verbose_name = "Дневная метрика"
        verbose_name_plural = "Дневные метрики"
        ordering = ["-date"]

    def __str__(self):
        return f"Metrics {self.date}"
