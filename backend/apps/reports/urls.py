from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import ListingReportViewSet

router = DefaultRouter()
router.register("", ListingReportViewSet, basename="listing-report")

urlpatterns = [path("", include(router.urls))]
