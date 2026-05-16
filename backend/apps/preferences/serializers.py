from rest_framework import serializers

from .models import UserPreference


class UserPreferenceSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserPreference
        fields = [
            "language",
            "theme",
            "email_notifications",
            "push_notifications",
            "telegram_notifications",
            "show_phone_to_others",
            "default_search_filters",
            "marketing_opt_in",
            "updated_at",
        ]
        read_only_fields = ["updated_at"]
