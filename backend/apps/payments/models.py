"""Тарифные планы и транзакции (интеграция Payme/Click — заготовка)."""
from django.conf import settings
from django.db import models

from apps.common.models import TimeStampedModel


class PaymentPlan(TimeStampedModel):
    """Тарифный план платформы."""

    class PlanCode(models.TextChoices):
        FREE = "free", "Бесплатный"
        BASIC = "basic", "Базовый"
        PREMIUM = "premium", "Премиум"
        BOOST = "boost", "Поднятие объявления"

    code = models.CharField("Код", max_length=30, choices=PlanCode.choices, unique=True)
    name = models.CharField("Название", max_length=200)
    description = models.TextField("Описание", blank=True)
    price_uzs = models.PositiveBigIntegerField("Цена (сум)", default=0)
    duration_days = models.PositiveIntegerField("Срок (дней)", default=30)
    listings_limit = models.PositiveIntegerField("Лимит объявлений", default=5)
    is_active = models.BooleanField("Активен", default=True)
    features = models.JSONField("Возможности", default=list, blank=True)

    class Meta:
        verbose_name = "Тарифный план"
        verbose_name_plural = "Тарифные планы"
        ordering = ["price_uzs"]

    def __str__(self):
        return self.name


class PaymentTransaction(TimeStampedModel):
    """Транзакция оплаты."""

    class Status(models.TextChoices):
        PENDING = "pending", "Ожидает"
        PROCESSING = "processing", "В обработке"
        COMPLETED = "completed", "Завершена"
        FAILED = "failed", "Ошибка"
        REFUNDED = "refunded", "Возврат"

    class Provider(models.TextChoices):
        PAYME = "payme", "Payme"
        CLICK = "click", "Click"
        MANUAL = "manual", "Ручная"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="payment_transactions",
        verbose_name="Пользователь",
    )
    plan = models.ForeignKey(
        PaymentPlan,
        on_delete=models.PROTECT,
        related_name="transactions",
        verbose_name="Тариф",
    )
    listing = models.ForeignKey(
        "listings.Listing",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="payment_transactions",
        verbose_name="Объявление",
    )
    amount_uzs = models.PositiveBigIntegerField("Сумма")
    status = models.CharField(
        "Статус",
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True,
    )
    provider = models.CharField("Провайдер", max_length=20, choices=Provider.choices, default=Provider.MANUAL)
    external_id = models.CharField("Внешний ID", max_length=200, blank=True, db_index=True)
    metadata = models.JSONField("Метаданные", default=dict, blank=True)
    paid_at = models.DateTimeField("Оплачено", null=True, blank=True)

    class Meta:
        verbose_name = "Транзакция"
        verbose_name_plural = "Транзакции"
        ordering = ["-created_at"]

    def __str__(self):
        return f"Tx #{self.pk} {self.status}"
