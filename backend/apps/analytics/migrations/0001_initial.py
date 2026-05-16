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
            name="DailyPlatformMetric",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("date", models.DateField(unique=True, verbose_name="Дата")),
                ("total_users", models.PositiveIntegerField(default=0, verbose_name="Всего пользователей")),
                ("new_users", models.PositiveIntegerField(default=0, verbose_name="Новых пользователей")),
                ("active_listings", models.PositiveIntegerField(default=0, verbose_name="Активных объявлений")),
                ("new_listings", models.PositiveIntegerField(default=0, verbose_name="Новых объявлений")),
                ("total_searches", models.PositiveIntegerField(default=0, verbose_name="Поисковых запросов")),
                ("total_messages", models.PositiveIntegerField(default=0, verbose_name="Сообщений")),
                ("total_listing_views", models.PositiveIntegerField(default=0, verbose_name="Просмотров объявлений")),
                ("metadata", models.JSONField(blank=True, default=dict, verbose_name="Дополнительно")),
                ("computed_at", models.DateTimeField(auto_now=True, verbose_name="Рассчитано")),
            ],
            options={
                "verbose_name": "Дневная метрика",
                "verbose_name_plural": "Дневные метрики",
                "ordering": ["-date"],
            },
        ),
        migrations.CreateModel(
            name="AnalyticsEvent",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("created_at", models.DateTimeField(auto_now_add=True, verbose_name="Создано")),
                ("updated_at", models.DateTimeField(auto_now=True, verbose_name="Обновлено")),
                ("event_type", models.CharField(choices=[("page_view", "Просмотр страницы"), ("listing_view", "Просмотр объявления"), ("search", "Поиск"), ("favorite", "Избранное"), ("message_sent", "Сообщение"), ("listing_created", "Создание объявления"), ("auth_login", "Вход"), ("auth_register", "Регистрация")], db_index=True, max_length=40, verbose_name="Тип")),
                ("channel", models.CharField(choices=[("web", "Веб"), ("mobile", "Мобильное"), ("telegram", "Telegram"), ("api", "API"), ("system", "Система")], default="api", max_length=20, verbose_name="Канал")),
                ("listing_id", models.PositiveIntegerField(blank=True, db_index=True, null=True, verbose_name="ID объявления")),
                ("session_id", models.CharField(blank=True, db_index=True, max_length=64, verbose_name="Сессия")),
                ("ip_hash", models.CharField(blank=True, max_length=32, verbose_name="Хэш IP")),
                ("user_agent", models.CharField(blank=True, max_length=500, verbose_name="User-Agent")),
                ("metadata", models.JSONField(blank=True, default=dict, verbose_name="Метаданные")),
                ("user", models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name="analytics_events", to=settings.AUTH_USER_MODEL, verbose_name="Пользователь")),
            ],
            options={
                "verbose_name": "Событие аналитики",
                "verbose_name_plural": "События аналитики",
                "ordering": ["-created_at"],
            },
        ),
    ]
