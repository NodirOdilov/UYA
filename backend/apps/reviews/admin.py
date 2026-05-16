from django.contrib import admin

from .models import ListingReview, OwnerReview


@admin.register(ListingReview)
class ListingReviewAdmin(admin.ModelAdmin):
    list_display = ("id", "listing", "author", "rating", "is_approved", "created_at")
    list_filter = ("is_approved", "rating", "created_at")
    search_fields = ("title", "comment", "listing__title", "author__email")
    raw_id_fields = ("listing", "author")


@admin.register(OwnerReview)
class OwnerReviewAdmin(admin.ModelAdmin):
    list_display = ("id", "owner", "author", "rating", "is_approved", "created_at")
    list_filter = ("is_approved", "rating")
    raw_id_fields = ("owner", "author")
