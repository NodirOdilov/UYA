"""Сигналы объявлений."""
from django.db.models.signals import pre_save, post_save
from django.dispatch import receiver

from .models import Listing


@receiver(pre_save, sender=Listing)
def cache_listing_status(sender, instance, **kwargs):
    """Запомнить предыдущий статус для post_save."""
    if instance.pk:
        try:
            old = Listing.objects.filter(pk=instance.pk).values_list("status", flat=True).first()
            instance._prev_status = old
        except Exception:
            instance._prev_status = None
    else:
        instance._prev_status = None


@receiver(post_save, sender=Listing)
def listing_status_changed(sender, instance, created, **kwargs):
    """Уведомление владельцу при смене статуса."""
    if created:
        return
    prev = getattr(instance, "_prev_status", None)
    if prev == instance.status:
        return
    if instance.status == Listing.Status.ACTIVE:
        _notify_listing(instance.pk, "approved")
    elif instance.status == Listing.Status.REJECTED:
        _notify_listing(instance.pk, "rejected")


def _notify_listing(listing_id, event):
    try:
        from apps.notifications.tasks import send_listing_status_notification

        send_listing_status_notification.delay(listing_id, event)
    except Exception:
        send_listing_status_notification(listing_id, event)
