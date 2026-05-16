"""Регионы и районы Узбекистана."""
from django.db import models


class Region(models.Model):
    """Вилоят / город республиканского подчинения."""

    name = models.CharField("Название", max_length=200, unique=True)
    slug = models.SlugField(max_length=220, unique=True)
    sort_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        verbose_name = "Регион"
        verbose_name_plural = "Регионы"
        ordering = ["sort_order", "name"]

    def __str__(self):
        return self.name


class District(models.Model):
    """Туман / город в регионе."""

    region = models.ForeignKey(Region, on_delete=models.CASCADE, related_name="districts")
    name = models.CharField("Название", max_length=200)
    slug = models.SlugField(max_length=220)

    class Meta:
        verbose_name = "Район"
        verbose_name_plural = "Районы"
        ordering = ["name"]
        unique_together = [("region", "name")]

    def __str__(self):
        return f"{self.name} ({self.region.name})"
