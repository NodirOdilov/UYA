"""Жалобы пользователей на объявления."""
from django.conf import settings
from django.db import models

from apps.common.models import TimeStampedModel
from apps.listings.models import Listing


class ListingReport(TimeStampedModel):
    """Жалоба на объявление."""

    class Reason(models.TextChoices):
        SPAM = "spam", "Спам"
        FRAUD = "fraud", "Мошенничество"
        WRONG_INFO = "wrong_info", "Неверная информация"
        DUPLICATE = "duplicate", "Дубликат"
        OFFENSIVE = "offensive", "Оскорбительный контент"
        OTHER = "other", "Другое"

    class Status(models.TextChoices):
        PENDING = "pending", "Ожидает"
        IN_REVIEW = "in_review", "На рассмотрении"
        RESOLVED = "resolved", "Решено"
        DISMISSED = "dismissed", "Отклонено"

    listing = models.ForeignKey(
        Listing,
        on_delete=models.CASCADE,
        related_name="reports",
        verbose_name="Объявление",
    )
    reporter = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="listing_reports",
        verbose_name="Автор жалобы",
    )
    reason = models.CharField("Причина", max_length=30, choices=Reason.choices)
    description = models.TextField("Описание", blank=True)
    status = models.CharField(
        "Статус",
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True,
    )
    moderator_note = models.TextField("Заметка модератора", blank=True)
    resolved_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="resolved_reports",
        verbose_name="Модератор",
    )
    resolved_at = models.DateTimeField("Решено", null=True, blank=True)

    class Meta:
        verbose_name = "Жалоба"
        verbose_name_plural = "Жалобы"
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["status", "-created_at"])]

    def __str__(self):
        return f"Report #{self.pk} listing={self.listing_id}"
