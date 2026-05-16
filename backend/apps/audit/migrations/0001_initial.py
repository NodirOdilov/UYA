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
            name="AuditLog",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("action", models.CharField(choices=[("create", "Создание"), ("update", "Обновление"), ("delete", "Удаление"), ("login", "Вход"), ("moderate", "Модерация"), ("export", "Экспорт"), ("system", "Системное")], db_index=True, max_length=20, verbose_name="Действие")),
                ("entity_type", models.CharField(db_index=True, max_length=80, verbose_name="Тип сущности")),
                ("entity_id", models.CharField(blank=True, max_length=64, verbose_name="ID сущности")),
                ("changes", models.JSONField(blank=True, default=dict, verbose_name="Изменения")),
                ("ip_address", models.GenericIPAddressField(blank=True, null=True, verbose_name="IP")),
                ("user_agent", models.CharField(blank=True, max_length=500, verbose_name="User-Agent")),
                ("message", models.TextField(blank=True, verbose_name="Сообщение")),
                ("created_at", models.DateTimeField(auto_now_add=True, db_index=True, verbose_name="Время")),
                ("actor", models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name="audit_logs", to=settings.AUTH_USER_MODEL, verbose_name="Исполнитель")),
            ],
            options={
                "verbose_name": "Запись аудита",
                "verbose_name_plural": "Журнал аудита",
                "ordering": ["-created_at"],
            },
        ),
    ]
