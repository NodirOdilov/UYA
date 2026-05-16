"""Автоматическая постановка в очередь модерации."""
from django.db.models.signals import post_save
from django.dispatch import receiver

from apps.listings.models import Listing

from .services import enqueue_listing


@receiver(post_save, sender=Listing)
def listing_to_moderation_queue(sender, instance, created, **kwargs):
    if instance.status == Listing.Status.REVIEW:
        enqueue_listing(instance)
