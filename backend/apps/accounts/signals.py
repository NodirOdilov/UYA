"""Сигналы пользователей."""
from django.db.models.signals import post_save
from django.dispatch import receiver

from apps.analytics.models import AnalyticsEvent
from apps.analytics.services import track_event
from apps.preferences.services import get_or_create_preferences

from .models import User


@receiver(post_save, sender=User)
def user_post_save(sender, instance, created, **kwargs):
    if created:
        get_or_create_preferences(instance)
        track_event(
            AnalyticsEvent.EventType.AUTH_REGISTER,
            user=instance,
            channel=AnalyticsEvent.Channel.API,
        )
