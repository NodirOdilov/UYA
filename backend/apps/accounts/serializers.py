"""Сериализаторы регистрации и профиля."""
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers

User = get_user_model()


class UserPublicSerializer(serializers.ModelSerializer):
    """Публичные данные пользователя (для карточки объявления)."""

    class Meta:
        model = User
        fields = ("id", "first_name", "last_name", "city", "bio", "date_joined")
        read_only_fields = fields


class UserProfileSerializer(serializers.ModelSerializer):
    """Профиль текущего пользователя."""

    PHONE_MASK = "+998 XX XXX XX XX"

    class Meta:
        model = User
        fields = (
            "id",
            "email",
            "phone",
            "first_name",
            "last_name",
            "city",
            "bio",
            "avatar",
            "date_joined",
            "role",
        )
        read_only_fields = ("id", "email", "date_joined", "role")

    def to_representation(self, instance):
        data = super().to_representation(instance)
        if data.get("phone"):
            data["phone"] = self.PHONE_MASK
        return data

    def update(self, instance, validated_data):
        validated_data.pop("phone", None)
        return super().update(instance, validated_data)


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])
    password_confirm = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ("email", "phone", "first_name", "last_name", "password", "password_confirm")

    def validate(self, attrs):
        if attrs["password"] != attrs["password_confirm"]:
            raise serializers.ValidationError({"password_confirm": "Пароли не совпадают."})
        return attrs

    def create(self, validated_data):
        validated_data.pop("password_confirm")
        password = validated_data.pop("password")
        return User.objects.create_user(password=password, **validated_data)


class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField()
    new_password = serializers.CharField(validators=[validate_password])

    def validate_old_password(self, value):
        user = self.context["request"].user
        if not user.check_password(value):
            raise serializers.ValidationError("Неверный текущий пароль.")
        return value
