"""Создать демо-аккаунт и суперпользователя."""
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

User = get_user_model()


class Command(BaseCommand):
    help = "demo@uya.uz + admin@uya.uz для разработки"

    def handle(self, *args, **options):
        demo, c1 = User.objects.update_or_create(
            email="demo@uya.uz",
            defaults={
                "first_name": "Sardor",
                "last_name": "Karimov",
                "city": "Toshkent shahri",
                "bio": "Демо-аккаунт Uya Platform",
                "is_active": True,
            },
        )
        demo.set_password("password123")
        demo.save()
        self.stdout.write(self.style.SUCCESS(f"Демо: demo@uya.uz / password123 ({'создан' if c1 else 'обновлён'})"))

        admin_email = "admin@uya.uz"
        if not User.objects.filter(email=admin_email).exists():
            User.objects.create_superuser(
                email=admin_email,
                password="admin123change",
                first_name="Admin",
                last_name="Uya",
            )
            self.stdout.write(self.style.SUCCESS(f"Админ: {admin_email} / admin123change"))
        else:
            self.stdout.write("Админ уже существует")
