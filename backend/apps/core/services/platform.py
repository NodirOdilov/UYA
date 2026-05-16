"""Сводная статистика платформы для публичного API."""
from django.contrib.auth import get_user_model

from apps.favorites.models import Favorite
from apps.listings.models import Listing
from apps.messaging.models import Conversation
from apps.reports.models import ListingReport
from apps.reviews.models import ListingReview

User = get_user_model()


def collect_platform_stats() -> dict:
    """Собрать расширенную статистику платформы."""
    return {
        "active_listings": Listing.objects.filter(status=Listing.Status.ACTIVE).count(),
        "total_listings": Listing.objects.count(),
        "total_users": User.objects.filter(is_active=True).count(),
        "total_favorites": Favorite.objects.count(),
        "total_conversations": Conversation.objects.count(),
        "total_reviews": ListingReview.objects.filter(is_approved=True).count(),
        "pending_reports": ListingReport.objects.filter(status=ListingReport.Status.PENDING).count(),
        "listings_in_review": Listing.objects.filter(status=Listing.Status.REVIEW).count(),
    }
