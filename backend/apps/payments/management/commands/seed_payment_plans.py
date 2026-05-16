"""Создать базовые тарифные планы."""
from django.core.management.base import BaseCommand

from apps.payments.services import seed_default_plans


class Command(BaseCommand):
    help = "Создать или обновить тарифные планы Uya Platform"

    def handle(self, *args, **options):
        seed_default_plans()
        self.stdout.write(self.style.SUCCESS("Тарифные планы обновлены."))
