from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import PaymentPlanViewSet, PaymentTransactionViewSet

router = DefaultRouter()
router.register("plans", PaymentPlanViewSet, basename="payment-plan")
router.register("transactions", PaymentTransactionViewSet, basename="payment-transaction")

urlpatterns = [path("", include(router.urls))]
