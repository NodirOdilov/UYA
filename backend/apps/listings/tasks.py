"""Фоновые задачи объявлений."""
from celery import shared_task
from django.core.management import call_command


@shared_task(name="listings.expire_promotions")
def expire_promotions_task():
    """Снять истёкшее продвижение."""
    call_command("expire_promotions")
    return {"ok": True}
