import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name="UserPreference",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("created_at", models.DateTimeField(auto_now_add=True, verbose_name="Создано")),
                ("updated_at", models.DateTimeField(auto_now=True, verbose_name="Обновлено")),
                ("language", models.CharField(choices=[("uz", "O'zbek"), ("ru", "Русский"), ("en", "English")], default="uz", max_length=5, verbose_name="Язык")),
                ("theme", models.CharField(choices=[("light", "Светлая"), ("dark", "Тёмная"), ("system", "Системная")], default="system", max_length=10, verbose_name="Тема")),
                ("email_notifications", models.BooleanField(default=True, verbose_name="Email-уведомления")),
                ("push_notifications", models.BooleanField(default=True, verbose_name="Push-уведомления")),
                ("telegram_notifications", models.BooleanField(default=False, verbose_name="Telegram-уведомления")),
                ("show_phone_to_others", models.BooleanField(default=False, verbose_name="Показывать телефон другим")),
                ("default_search_filters", models.JSONField(blank=True, default=dict, verbose_name="Фильтры поиска по умолчанию")),
                ("marketing_opt_in", models.BooleanField(default=False, verbose_name="Маркетинговые рассылки")),
                ("user", models.OneToOneField(on_delete=django.db.models.deletion.CASCADE, related_name="preferences", to=settings.AUTH_USER_MODEL, verbose_name="Пользователь")),
            ],
            options={
                "verbose_name": "Настройки пользователя",
                "verbose_name_plural": "Настройки пользователей",
            },
        ),
    ]
