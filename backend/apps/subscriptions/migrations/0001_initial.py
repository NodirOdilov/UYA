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
            name="SavedSearch",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("created_at", models.DateTimeField(auto_now_add=True, verbose_name="Создано")),
                ("updated_at", models.DateTimeField(auto_now=True, verbose_name="Обновлено")),
                ("name", models.CharField(max_length=200, verbose_name="Название")),
                ("filters", models.JSONField(default=dict, verbose_name="Фильтры")),
                ("notify_email", models.BooleanField(default=True, verbose_name="Email-уведомления")),
                ("notify_push", models.BooleanField(default=True, verbose_name="Push-уведомления")),
                ("notify_telegram", models.BooleanField(default=False, verbose_name="Telegram-уведомления")),
                ("is_active", models.BooleanField(default=True, verbose_name="Активна")),
                ("last_notified_at", models.DateTimeField(blank=True, null=True, verbose_name="Последнее уведомление")),
                ("matches_count", models.PositiveIntegerField(default=0, verbose_name="Совпадений за период")),
                ("user", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="saved_searches", to=settings.AUTH_USER_MODEL, verbose_name="Пользователь")),
            ],
            options={
                "verbose_name": "Сохранённый поиск",
                "verbose_name_plural": "Сохранённые поиски",
                "ordering": ["-created_at"],
            },
        ),
        migrations.CreateModel(
            name="SearchAlertLog",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("created_at", models.DateTimeField(auto_now_add=True, verbose_name="Создано")),
                ("updated_at", models.DateTimeField(auto_now=True, verbose_name="Обновлено")),
                ("listings_found", models.PositiveIntegerField(default=0, verbose_name="Найдено объявлений")),
                ("channel", models.CharField(default="email", max_length=20, verbose_name="Канал")),
                ("success", models.BooleanField(default=True, verbose_name="Успешно")),
                ("error_message", models.TextField(blank=True, verbose_name="Ошибка")),
                ("saved_search", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="alert_logs", to="subscriptions.savedsearch", verbose_name="Поиск")),
            ],
            options={
                "verbose_name": "Лог алерта",
                "verbose_name_plural": "Логи алертов",
                "ordering": ["-created_at"],
            },
        ),
    ]
