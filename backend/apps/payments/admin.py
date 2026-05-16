from django.contrib import admin

from .models import PaymentPlan, PaymentTransaction


@admin.register(PaymentPlan)
class PaymentPlanAdmin(admin.ModelAdmin):
    list_display = ("code", "name", "price_uzs", "duration_days", "listings_limit", "is_active")
    list_filter = ("is_active",)


@admin.register(PaymentTransaction)
class PaymentTransactionAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "plan", "amount_uzs", "status", "provider", "created_at")
    list_filter = ("status", "provider", "created_at")
    raw_id_fields = ("user", "plan", "listing")
    readonly_fields = ("created_at", "updated_at")
