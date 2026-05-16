from rest_framework.routers import DefaultRouter

from .views import DistrictViewSet, RegionViewSet

router = DefaultRouter()
router.register("regions", RegionViewSet, basename="region")
router.register("districts", DistrictViewSet, basename="district")

urlpatterns = router.urls
