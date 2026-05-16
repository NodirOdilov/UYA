"""Сервис платежей."""
from django.utils import timezone

from apps.listings.models import Listing

from .models import PaymentPlan, PaymentTransaction


def create_pending_transaction(*, user, plan_code: str, listing_id=None) -> PaymentTransaction:
    """Создать транзакцию в статусе pending."""
    plan = PaymentPlan.objects.get(code=plan_code, is_active=True)
    return PaymentTransaction.objects.create(
        user=user,
        plan=plan,
        listing_id=listing_id,
        amount_uzs=plan.price_uzs,
        status=PaymentTransaction.Status.PENDING,
        provider=PaymentTransaction.Provider.MANUAL,
    )


def complete_transaction(transaction: PaymentTransaction, external_id: str = "") -> PaymentTransaction:
    """Завершить оплату и применить тариф."""
    transaction.status = PaymentTransaction.Status.COMPLETED
    transaction.paid_at = timezone.now()
    if external_id:
        transaction.external_id = external_id
    transaction.save(update_fields=["status", "paid_at", "external_id", "updated_at"])
    _apply_plan_benefits(transaction)
    return transaction


def _apply_plan_benefits(transaction: PaymentTransaction):
    """Применить эффекты тарифа к объявлению."""
    plan = transaction.plan
    listing = transaction.listing
    if not listing:
        return
    if plan.code == PaymentPlan.PlanCode.BOOST:
        listing.is_featured = True
        listing.promoted_until = timezone.now() + timezone.timedelta(days=plan.duration_days)
        listing.save(update_fields=["is_featured", "promoted_until", "updated_at"])
    elif plan.code == PaymentPlan.PlanCode.PREMIUM:
        listing.is_featured = True
        listing.save(update_fields=["is_featured", "updated_at"])


def seed_default_plans():
    """Создать базовые тарифы при первом запуске."""
    defaults = [
        {
            "code": PaymentPlan.PlanCode.FREE,
            "name": "Бесплатный",
            "price_uzs": 0,
            "duration_days": 365,
            "listings_limit": 3,
            "features": ["3 объявления", "Базовая поддержка"],
        },
        {
            "code": PaymentPlan.PlanCode.BASIC,
            "name": "Базовый",
            "price_uzs": 99000,
            "duration_days": 30,
            "listings_limit": 10,
            "features": ["10 объявлений", "Приоритет в поиске"],
        },
        {
            "code": PaymentPlan.PlanCode.PREMIUM,
            "name": "Премиум",
            "price_uzs": 299000,
            "duration_days": 30,
            "listings_limit": 50,
            "features": ["50 объявлений", "Выделение карточки", "Аналитика"],
        },
        {
            "code": PaymentPlan.PlanCode.BOOST,
            "name": "Поднятие объявления",
            "price_uzs": 49000,
            "duration_days": 7,
            "listings_limit": 1,
            "features": ["Поднятие в топ на 7 дней"],
        },
    ]
    for item in defaults:
        PaymentPlan.objects.update_or_create(code=item["code"], defaults=item)
