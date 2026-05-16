"""Журнал действий администраторов и системы."""
from django.conf import settings
from django.db import models


class AuditLog(models.Model):
    """Запись аудита."""

    class Action(models.TextChoices):
        CREATE = "create", "Создание"
        UPDATE = "update", "Обновление"
        DELETE = "delete", "Удаление"
        LOGIN = "login", "Вход"
        MODERATE = "moderate", "Модерация"
        EXPORT = "export", "Экспорт"
        SYSTEM = "system", "Системное"

    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="audit_logs",
        verbose_name="Исполнитель",
    )
    action = models.CharField("Действие", max_length=20, choices=Action.choices, db_index=True)
    entity_type = models.CharField("Тип сущности", max_length=80, db_index=True)
    entity_id = models.CharField("ID сущности", max_length=64, blank=True)
    changes = models.JSONField("Изменения", default=dict, blank=True)
    ip_address = models.GenericIPAddressField("IP", null=True, blank=True)
    user_agent = models.CharField("User-Agent", max_length=500, blank=True)
    message = models.TextField("Сообщение", blank=True)
    created_at = models.DateTimeField("Время", auto_now_add=True, db_index=True)

    class Meta:
        verbose_name = "Запись аудита"
        verbose_name_plural = "Журнал аудита"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["entity_type", "entity_id"]),
            models.Index(fields=["-created_at"]),
        ]

    def __str__(self):
        return f"{self.action} {self.entity_type}:{self.entity_id}"
