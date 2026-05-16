import django.core.validators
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
            name="ListingReview",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("created_at", models.DateTimeField(auto_now_add=True, verbose_name="Создано")),
                ("updated_at", models.DateTimeField(auto_now=True, verbose_name="Обновлено")),
                (
                    "rating",
                    models.PositiveSmallIntegerField(
                        validators=[
                            django.core.validators.MinValueValidator(1),
                            django.core.validators.MaxValueValidator(5),
                        ],
                        verbose_name="Оценка",
                    ),
                ),
                ("title", models.CharField(blank=True, max_length=200, verbose_name="Заголовок")),
                ("comment", models.TextField(blank=True, verbose_name="Комментарий")),
                ("is_approved", models.BooleanField(default=False, verbose_name="Одобрено модератором")),
                ("is_visible", models.BooleanField(default=True, verbose_name="Видимый")),
                (
                    "author",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="listing_reviews",
                        to=settings.AUTH_USER_MODEL,
                        verbose_name="Автор",
                    ),
                ),
                (
                    "listing",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="reviews",
                        to="listings.listing",
                        verbose_name="Объявление",
                    ),
                ),
            ],
            options={
                "verbose_name": "Отзыв на объявление",
                "verbose_name_plural": "Отзывы на объявления",
                "ordering": ["-created_at"],
                "unique_together": {("listing", "author")},
            },
        ),
        migrations.CreateModel(
            name="OwnerReview",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("created_at", models.DateTimeField(auto_now_add=True, verbose_name="Создано")),
                ("updated_at", models.DateTimeField(auto_now=True, verbose_name="Обновлено")),
                (
                    "rating",
                    models.PositiveSmallIntegerField(
                        validators=[
                            django.core.validators.MinValueValidator(1),
                            django.core.validators.MaxValueValidator(5),
                        ],
                        verbose_name="Оценка",
                    ),
                ),
                ("comment", models.TextField(blank=True, verbose_name="Комментарий")),
                ("is_approved", models.BooleanField(default=False, verbose_name="Одобрено")),
                (
                    "author",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="owner_reviews_written",
                        to=settings.AUTH_USER_MODEL,
                        verbose_name="Автор",
                    ),
                ),
                (
                    "owner",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="owner_reviews_received",
                        to=settings.AUTH_USER_MODEL,
                        verbose_name="Владелец",
                    ),
                ),
            ],
            options={
                "verbose_name": "Отзыв на владельца",
                "verbose_name_plural": "Отзывы на владельцев",
                "ordering": ["-created_at"],
                "unique_together": {("owner", "author")},
            },
        ),
        migrations.AddIndex(
            model_name="listingreview",
            index=models.Index(fields=["listing", "is_approved"], name="reviews_lis_listing_8a0f0d_idx"),
        ),
        migrations.AddIndex(
            model_name="listingreview",
            index=models.Index(fields=["-created_at"], name="reviews_lis_created_4b2e1a_idx"),
        ),
    ]
