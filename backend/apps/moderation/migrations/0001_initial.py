import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        ("listings", "0001_initial"),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name="ModerationQueue",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("created_at", models.DateTimeField(auto_now_add=True, verbose_name="Создано")),
                ("updated_at", models.DateTimeField(auto_now=True, verbose_name="Обновлено")),
                ("priority", models.CharField(choices=[("low", "Низкий"), ("normal", "Обычный"), ("high", "Высокий")], default="normal", max_length=10, verbose_name="Приоритет")),
                ("state", models.CharField(choices=[("pending", "Ожидает"), ("in_progress", "В работе"), ("done", "Завершено")], db_index=True, default="pending", max_length=20, verbose_name="Состояние")),
                ("notes", models.TextField(blank=True, verbose_name="Заметки")),
                ("assigned_to", models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name="assigned_moderations", to=settings.AUTH_USER_MODEL, verbose_name="Модератор")),
                ("listing", models.OneToOneField(on_delete=django.db.models.deletion.CASCADE, related_name="moderation_queue", to="listings.listing", verbose_name="Объявление")),
            ],
            options={
                "verbose_name": "Очередь модерации",
                "verbose_name_plural": "Очередь модерации",
                "ordering": ["-created_at"],
            },
        ),
        migrations.CreateModel(
            name="ModerationAction",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("created_at", models.DateTimeField(auto_now_add=True, verbose_name="Создано")),
                ("updated_at", models.DateTimeField(auto_now=True, verbose_name="Обновлено")),
                ("action", models.CharField(choices=[("approve", "Одобрить"), ("reject", "Отклонить"), ("request_edit", "Запросить правки"), ("escalate", "Эскалация")], max_length=20, verbose_name="Действие")),
                ("previous_status", models.CharField(blank=True, max_length=20, verbose_name="Было")),
                ("new_status", models.CharField(blank=True, max_length=20, verbose_name="Стало")),
                ("comment", models.TextField(blank=True, verbose_name="Комментарий")),
                ("listing", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="moderation_actions", to="listings.listing", verbose_name="Объявление")),
                ("moderator", models.ForeignKey(null=True, on_delete=django.db.models.deletion.SET_NULL, related_name="moderation_actions", to=settings.AUTH_USER_MODEL, verbose_name="Модератор")),
            ],
            options={
                "verbose_name": "Действие модерации",
                "verbose_name_plural": "Действия модерации",
                "ordering": ["-created_at"],
            },
        ),
    ]
