from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import ModerationActionViewSet, ModerationQueueViewSet

router = DefaultRouter()
router.register("queue", ModerationQueueViewSet, basename="moderation-queue")
router.register("actions", ModerationActionViewSet, basename="moderation-action")

urlpatterns = [path("", include(router.urls))]
