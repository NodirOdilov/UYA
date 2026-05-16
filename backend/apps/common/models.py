"""Абстрактные базовые модели."""
from django.db import models


class TimeStampedModel(models.Model):
    """Базовая модель с метками времени создания и обновления."""

    created_at = models.DateTimeField("Создано", auto_now_add=True)
    updated_at = models.DateTimeField("Обновлено", auto_now=True)

    class Meta:
        abstract = True
