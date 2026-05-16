"""Отзывы на объявления и владельцев."""
from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models

from apps.common.models import TimeStampedModel
from apps.listings.models import Listing


class ListingReview(TimeStampedModel):
    """Отзыв пользователя на объявление."""

    listing = models.ForeignKey(
        Listing,
        on_delete=models.CASCADE,
        related_name="reviews",
        verbose_name="Объявление",
    )
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="listing_reviews",
        verbose_name="Автор",
    )
    rating = models.PositiveSmallIntegerField(
        "Оценка",
        validators=[MinValueValidator(1), MaxValueValidator(5)],
    )
    title = models.CharField("Заголовок", max_length=200, blank=True)
    comment = models.TextField("Комментарий", blank=True)
    is_approved = models.BooleanField("Одобрено модератором", default=False)
    is_visible = models.BooleanField("Видимый", default=True)

    class Meta:
        verbose_name = "Отзыв на объявление"
        verbose_name_plural = "Отзывы на объявления"
        unique_together = [("listing", "author")]
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["listing", "is_approved"]),
            models.Index(fields=["-created_at"]),
        ]

    def __str__(self):
        return f"Review #{self.pk} listing={self.listing_id} rating={self.rating}"


class OwnerReview(TimeStampedModel):
    """Отзыв на владельца (агрегируется по всем его объявлениям)."""

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="owner_reviews_received",
        verbose_name="Владелец",
    )
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="owner_reviews_written",
        verbose_name="Автор",
    )
    rating = models.PositiveSmallIntegerField(
        "Оценка",
        validators=[MinValueValidator(1), MaxValueValidator(5)],
    )
    comment = models.TextField("Комментарий", blank=True)
    is_approved = models.BooleanField("Одобрено", default=False)

    class Meta:
        verbose_name = "Отзыв на владельца"
        verbose_name_plural = "Отзывы на владельцев"
        unique_together = [("owner", "author")]
        ordering = ["-created_at"]

    def __str__(self):
        return f"OwnerReview #{self.pk} owner={self.owner_id}"
