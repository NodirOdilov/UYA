"""Модель пользователя Uya Platform."""
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from django.db import models
from phonenumber_field.modelfields import PhoneNumberField

from .managers import UserManager


class User(AbstractBaseUser, PermissionsMixin):
    """Пользователь платформы (email + телефон)."""

    class Role(models.TextChoices):
        USER = "user", "Пользователь"
        MODERATOR = "moderator", "Модератор"
        ADMIN = "admin", "Администратор"

    email = models.EmailField("Email", unique=True, db_index=True)
    phone = PhoneNumberField("Телефон", blank=True, null=True, region="UZ")
    first_name = models.CharField("Имя", max_length=120)
    last_name = models.CharField("Фамилия", max_length=120)
    city = models.CharField("Город", max_length=200, blank=True)
    bio = models.TextField("О себе", blank=True)
    avatar = models.ImageField("Аватар", upload_to="avatars/%Y/%m/", blank=True, null=True)
    role = models.CharField("Роль", max_length=20, choices=Role.choices, default=Role.USER)
    is_staff = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    date_joined = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    # Внешний id из seed (seller-0001) для импорта
    external_id = models.CharField(max_length=64, blank=True, db_index=True, unique=True, null=True)

    objects = UserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["first_name", "last_name"]

    class Meta:
        verbose_name = "Пользователь"
        verbose_name_plural = "Пользователи"
        ordering = ["-date_joined"]

    def __str__(self):
        return self.email

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}".strip()
