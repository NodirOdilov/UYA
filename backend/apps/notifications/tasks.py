"""Фоновые задачи уведомлений (Celery)."""
from celery import shared_task


@shared_task
def send_listing_status_notification(listing_id, event):
    """Создать уведомление владельцу при смене статуса объявления."""
    from apps.listings.models import Listing

    from .services import notify_listing_status

    try:
        listing = Listing.objects.select_related("owner").get(pk=listing_id)
    except Listing.DoesNotExist:
        return
    notify_listing_status(listing.owner, listing, event)
