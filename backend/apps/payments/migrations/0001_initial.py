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
            name="PaymentPlan",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("created_at", models.DateTimeField(auto_now_add=True, verbose_name="Создано")),
                ("updated_at", models.DateTimeField(auto_now=True, verbose_name="Обновлено")),
                ("code", models.CharField(choices=[("free", "Бесплатный"), ("basic", "Базовый"), ("premium", "Премиум"), ("boost", "Поднятие объявления")], max_length=30, unique=True, verbose_name="Код")),
                ("name", models.CharField(max_length=200, verbose_name="Название")),
                ("description", models.TextField(blank=True, verbose_name="Описание")),
                ("price_uzs", models.PositiveBigIntegerField(default=0, verbose_name="Цена (сум)")),
                ("duration_days", models.PositiveIntegerField(default=30, verbose_name="Срок (дней)")),
                ("listings_limit", models.PositiveIntegerField(default=5, verbose_name="Лимит объявлений")),
                ("is_active", models.BooleanField(default=True, verbose_name="Активен")),
                ("features", models.JSONField(blank=True, default=list, verbose_name="Возможности")),
            ],
            options={
                "verbose_name": "Тарифный план",
                "verbose_name_plural": "Тарифные планы",
                "ordering": ["price_uzs"],
            },
        ),
        migrations.CreateModel(
            name="PaymentTransaction",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("created_at", models.DateTimeField(auto_now_add=True, verbose_name="Создано")),
                ("updated_at", models.DateTimeField(auto_now=True, verbose_name="Обновлено")),
                ("amount_uzs", models.PositiveBigIntegerField(verbose_name="Сумма")),
                ("status", models.CharField(choices=[("pending", "Ожидает"), ("processing", "В обработке"), ("completed", "Завершена"), ("failed", "Ошибка"), ("refunded", "Возврат")], db_index=True, default="pending", max_length=20, verbose_name="Статус")),
                ("provider", models.CharField(choices=[("payme", "Payme"), ("click", "Click"), ("manual", "Ручная")], default="manual", max_length=20, verbose_name="Провайдер")),
                ("external_id", models.CharField(blank=True, db_index=True, max_length=200, verbose_name="Внешний ID")),
                ("metadata", models.JSONField(blank=True, default=dict, verbose_name="Метаданные")),
                ("paid_at", models.DateTimeField(blank=True, null=True, verbose_name="Оплачено")),
                ("listing", models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name="payment_transactions", to="listings.listing", verbose_name="Объявление")),
                ("plan", models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name="transactions", to="payments.paymentplan", verbose_name="Тариф")),
                ("user", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="payment_transactions", to=settings.AUTH_USER_MODEL, verbose_name="Пользователь")),
            ],
            options={
                "verbose_name": "Транзакция",
                "verbose_name_plural": "Транзакции",
                "ordering": ["-created_at"],
            },
        ),
    ]
