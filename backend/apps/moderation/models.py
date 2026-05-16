"""Очередь модерации и история решений."""
from django.conf import settings
from django.db import models

from apps.common.models import TimeStampedModel
from apps.listings.models import Listing


class ModerationQueue(TimeStampedModel):
    """Элемент очереди модерации объявления."""

    class Priority(models.TextChoices):
        LOW = "low", "Низкий"
        NORMAL = "normal", "Обычный"
        HIGH = "high", "Высокий"

    class State(models.TextChoices):
        PENDING = "pending", "Ожидает"
        IN_PROGRESS = "in_progress", "В работе"
        DONE = "done", "Завершено"

    listing = models.OneToOneField(
        Listing,
        on_delete=models.CASCADE,
        related_name="moderation_queue",
        verbose_name="Объявление",
    )
    priority = models.CharField(
        "Приоритет",
        max_length=10,
        choices=Priority.choices,
        default=Priority.NORMAL,
    )
    state = models.CharField(
        "Состояние",
        max_length=20,
        choices=State.choices,
        default=State.PENDING,
        db_index=True,
    )
    assigned_to = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="assigned_moderations",
        verbose_name="Модератор",
    )
    notes = models.TextField("Заметки", blank=True)

    class Meta:
        verbose_name = "Очередь модерации"
        verbose_name_plural = "Очередь модерации"
        ordering = ["-created_at"]

    def __str__(self):
        return f"Moderation listing={self.listing_id} ({self.state})"


class ModerationAction(TimeStampedModel):
    """Запись о действии модератора."""

    class Action(models.TextChoices):
        APPROVE = "approve", "Одобрить"
        REJECT = "reject", "Отклонить"
        REQUEST_EDIT = "request_edit", "Запросить правки"
        ESCALATE = "escalate", "Эскалация"

    listing = models.ForeignKey(
        Listing,
        on_delete=models.CASCADE,
        related_name="moderation_actions",
        verbose_name="Объявление",
    )
    moderator = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name="moderation_actions",
        verbose_name="Модератор",
    )
    action = models.CharField("Действие", max_length=20, choices=Action.choices)
    previous_status = models.CharField("Было", max_length=20, blank=True)
    new_status = models.CharField("Стало", max_length=20, blank=True)
    comment = models.TextField("Комментарий", blank=True)

    class Meta:
        verbose_name = "Действие модерации"
        verbose_name_plural = "Действия модерации"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.action} listing={self.listing_id}"
