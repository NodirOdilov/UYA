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
            name="ListingReport",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("created_at", models.DateTimeField(auto_now_add=True, verbose_name="Создано")),
                ("updated_at", models.DateTimeField(auto_now=True, verbose_name="Обновлено")),
                ("reason", models.CharField(choices=[("spam", "Спам"), ("fraud", "Мошенничество"), ("wrong_info", "Неверная информация"), ("duplicate", "Дубликат"), ("offensive", "Оскорбительный контент"), ("other", "Другое")], max_length=30, verbose_name="Причина")),
                ("description", models.TextField(blank=True, verbose_name="Описание")),
                ("status", models.CharField(choices=[("pending", "Ожидает"), ("in_review", "На рассмотрении"), ("resolved", "Решено"), ("dismissed", "Отклонено")], db_index=True, default="pending", max_length=20, verbose_name="Статус")),
                ("moderator_note", models.TextField(blank=True, verbose_name="Заметка модератора")),
                ("resolved_at", models.DateTimeField(blank=True, null=True, verbose_name="Решено")),
                ("listing", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="reports", to="listings.listing", verbose_name="Объявление")),
                ("reporter", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="listing_reports", to=settings.AUTH_USER_MODEL, verbose_name="Автор жалобы")),
                ("resolved_by", models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name="resolved_reports", to=settings.AUTH_USER_MODEL, verbose_name="Модератор")),
            ],
            options={
                "verbose_name": "Жалоба",
                "verbose_name_plural": "Жалобы",
                "ordering": ["-created_at"],
            },
        ),
    ]
