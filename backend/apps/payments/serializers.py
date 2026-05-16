from rest_framework import serializers

from .models import PaymentPlan, PaymentTransaction


class PaymentPlanSerializer(serializers.ModelSerializer):
    class Meta:
        model = PaymentPlan
        fields = [
            "id",
            "code",
            "name",
            "description",
            "price_uzs",
            "duration_days",
            "listings_limit",
            "features",
        ]


class PaymentTransactionSerializer(serializers.ModelSerializer):
    plan_name = serializers.CharField(source="plan.name", read_only=True)

    class Meta:
        model = PaymentTransaction
        fields = [
            "id",
            "plan",
            "plan_name",
            "listing",
            "amount_uzs",
            "status",
            "provider",
            "external_id",
            "paid_at",
            "created_at",
        ]
        read_only_fields = ["status", "external_id", "paid_at", "created_at"]
