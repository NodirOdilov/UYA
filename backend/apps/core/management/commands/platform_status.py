"""Вывод статуса платформы в консоль."""
from django.core.management.base import BaseCommand

from apps.core.services.platform import collect_platform_stats


class Command(BaseCommand):
    help = "Показать сводную статистику Uya Platform"

    def handle(self, *args, **options):
        stats = collect_platform_stats()
        for key, value in stats.items():
            self.stdout.write(f"  {key}: {value}")
        self.stdout.write(self.style.SUCCESS("Готово."))
