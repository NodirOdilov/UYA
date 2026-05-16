"""Валидаторы объявлений."""
from django.core.exceptions import ValidationError


def validate_listing_price(value, currency: str = "UZS"):
    """Проверка диапазона цены."""
    if value is None or value < 0:
        raise ValidationError("Цена не может быть отрицательной.")
    if currency == "UZS" and value > 50_000_000_000:
        raise ValidationError("Слишком большая цена в сумах.")
    if currency == "USD" and value > 10_000_000:
        raise ValidationError("Слишком большая цена в долларах.")


def validate_rooms(value):
    if value is not None and (value < 0 or value > 50):
        raise ValidationError("Некорректное количество комнат.")
