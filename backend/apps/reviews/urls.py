from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import ListingReviewViewSet, OwnerReviewViewSet

router = DefaultRouter()
router.register("listing-reviews", ListingReviewViewSet, basename="listing-review")
router.register("owner-reviews", OwnerReviewViewSet, basename="owner-review")

urlpatterns = [path("", include(router.urls))]
