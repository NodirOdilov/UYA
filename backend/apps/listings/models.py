"""Модели объявлений о недвижимости."""
from django.conf import settings
from django.db import models

from apps.geo.models import District, Region


class Listing(models.Model):
    """Объявление (аренда / продажа)."""

    class PropertyType(models.TextChoices):
        KVARTIRA = "kvartira", "Квартира"
        UY = "uy", "Дом"
        STUDIYA = "studiya", "Студия"
        XONA = "xona", "Комната"

    class Purpose(models.TextChoices):
        IJARA = "ijara", "Аренда"
        SOTISH = "sotish", "Продажа"

    class Currency(models.TextChoices):
        UZS = "UZS", "Сум"
        USD = "USD", "Доллар"

    class Status(models.TextChoices):
        ACTIVE = "active", "Активно"
        REVIEW = "review", "На модерации"
        EXPIRED = "expired", "Истекло"
        REJECTED = "rejected", "Отклонено"

    class Condition(models.TextChoices):
        EURO = "euro", "Евроремонт"
        GOOD = "good", "Хорошее"
        AVERAGE = "average", "Среднее"
        RENOVATION = "renovation", "Под ремонт"

    class Furniture(models.TextChoices):
        FURNISHED = "furnished", "С мебелью"
        PARTIAL = "partial", "Частично"
        UNFURNISHED = "unfurnished", "Без мебели"

    class Audience(models.TextChoices):
        FAMILY = "family", "Семья"
        SINGLE = "single", "Один"
        STUDENTS = "students", "Студенты"
        ANY = "any", "Любые"

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="listings",
        verbose_name="Владелец",
    )
    title = models.CharField("Заголовок", max_length=500)
    property_type = models.CharField(max_length=20, choices=PropertyType.choices)
    purpose = models.CharField(max_length=20, choices=Purpose.choices)
    price = models.PositiveBigIntegerField("Цена (число)")
    currency = models.CharField(max_length=3, choices=Currency.choices, default=Currency.UZS)
    rooms = models.PositiveSmallIntegerField(default=1)
    bathrooms = models.PositiveSmallIntegerField(default=1)
    area = models.PositiveIntegerField("Площадь, м²")
    floor = models.CharField(max_length=10, blank=True)
    max_floor = models.CharField(max_length=10, blank=True)
    region = models.ForeignKey(
        Region, on_delete=models.SET_NULL, null=True, blank=True, related_name="listings"
    )
    district = models.ForeignKey(
        District, on_delete=models.SET_NULL, null=True, blank=True, related_name="listings"
    )
    province_text = models.CharField(max_length=200, blank=True)
    district_text = models.CharField(max_length=200, blank=True)
    neighborhood = models.CharField(max_length=200, blank=True)
    address = models.CharField(max_length=500, blank=True)
    landmark = models.CharField(max_length=300, blank=True)
    metro = models.CharField(max_length=120, blank=True)
    condition = models.CharField(max_length=20, choices=Condition.choices, blank=True)
    furniture = models.CharField(max_length=20, choices=Furniture.choices, blank=True)
    audience = models.CharField(max_length=20, choices=Audience.choices, blank=True)
    description = models.TextField(blank=True)
    amenities = models.JSONField(default=list, blank=True)
    nearby = models.JSONField(default=list, blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.REVIEW)
    views = models.PositiveIntegerField(default=0)
    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    published_at = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    # Для идемпотентного импорта seed
    external_id = models.PositiveIntegerField(null=True, blank=True, unique=True, db_index=True)
    is_featured = models.BooleanField("В топе", default=False, db_index=True)
    promoted_until = models.DateTimeField("Продвижение до", null=True, blank=True)

    class Meta:
        verbose_name = "Объявление"
        verbose_name_plural = "Объявления"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["status", "purpose"]),
            models.Index(fields=["property_type", "rooms"]),
            models.Index(fields=["-created_at"]),
        ]

    def __str__(self):
        return self.title

    @property
    def price_uzs(self):
        from django.conf import settings

        if self.currency == self.Currency.USD:
            return int(self.price * settings.USD_TO_UZS_RATE)
        return int(self.price)


class ListingImage(models.Model):
    """Изображение объявления."""

    listing = models.ForeignKey(Listing, on_delete=models.CASCADE, related_name="images")
    image = models.ImageField(upload_to="listings/%Y/%m/", blank=True, null=True)
    external_url = models.URLField(max_length=1000, blank=True)
    sort_order = models.PositiveSmallIntegerField(default=0)
    is_primary = models.BooleanField(default=False)

    class Meta:
        ordering = ["sort_order", "id"]

    def __str__(self):
        return f"Image #{self.pk} for {self.listing_id}"

    @property
    def url(self):
        if self.image:
            return self.image.url
        return self.external_url or ""
