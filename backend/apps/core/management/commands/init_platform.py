"""Полная инициализация платформы Uya."""
from django.core.management import call_command
from django.core.management.base import BaseCommand


class Command(BaseCommand):
    help = "Миграции, гео, демо, тарифы и seed — одной командой"

    def add_arguments(self, parser):
        parser.add_argument("--skip-seed", action="store_true", help="Не импортировать seed JSON")
        parser.add_argument("--skip-demo", action="store_true", help="Не создавать demo@uya.uz")

    def handle(self, *args, **options):
        self.stdout.write("Миграции…")
        call_command("migrate", "--noinput")
        self.stdout.write("География…")
        call_command("load_geo")
        if not options["skip_demo"]:
            self.stdout.write("Демо-пользователь…")
            call_command("setup_demo")
        self.stdout.write("Тарифные планы…")
        call_command("seed_payment_plans")
        if not options["skip_seed"]:
            self.stdout.write("Импорт seed…")
            call_command("import_seed")
        self.stdout.write(self.style.SUCCESS("Платформа Uya инициализирована."))
