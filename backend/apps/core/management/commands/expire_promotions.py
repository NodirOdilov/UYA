"""Снять истёкшее продвижение объявлений."""
from django.core.management.base import BaseCommand
from django.utils import timezone

from apps.listings.models import Listing


class Command(BaseCommand):
    help = "Сбросить is_featured у объявлений с истёкшим promoted_until"

    def handle(self, *args, **options):
        now = timezone.now()
        updated = Listing.objects.filter(promoted_until__lt=now, is_featured=True).update(
            is_featured=False,
            promoted_until=None,
        )
        self.stdout.write(self.style.SUCCESS(f"Обновлено объявлений: {updated}"))
