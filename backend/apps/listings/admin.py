from django.contrib import admin

from .models import Listing, ListingImage


class ListingImageInline(admin.TabularInline):
    model = ListingImage
    extra = 0


@admin.register(Listing)
class ListingAdmin(admin.ModelAdmin):
    list_display = ("title", "owner", "purpose", "property_type", "price", "currency", "status", "created_at")
    list_filter = ("status", "purpose", "property_type", "currency")
    search_fields = ("title", "address", "owner__email", "external_id")
    raw_id_fields = ("owner", "region", "district")
    inlines = [ListingImageInline]
    actions = ["approve_listings", "reject_listings"]

    @admin.action(description="Одобрить выбранные")
    def approve_listings(self, request, queryset):
        queryset.update(status=Listing.Status.ACTIVE)

    @admin.action(description="Отклонить выбранные")
    def reject_listings(self, request, queryset):
        queryset.update(status=Listing.Status.REJECTED)
