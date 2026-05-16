"""API жалоб."""
from django.utils import timezone
from rest_framework import viewsets
from rest_framework.permissions import IsAdminUser, IsAuthenticated

from .models import ListingReport
from .serializers import ListingReportModeratorSerializer, ListingReportSerializer


class ListingReportViewSet(viewsets.ModelViewSet):
    """Создание жалоб пользователями, модерация администраторами."""

    queryset = ListingReport.objects.select_related("listing", "reporter", "resolved_by")

    def get_serializer_class(self):
        if self.request.user.is_staff and self.action in ("update", "partial_update"):
            return ListingReportModeratorSerializer
        return ListingReportSerializer

    def get_permissions(self):
        if self.action in ("update", "partial_update", "destroy"):
            return [IsAdminUser()]
        return [IsAuthenticated()]

    def get_queryset(self):
        qs = super().get_queryset()
        if not self.request.user.is_staff:
            qs = qs.filter(reporter=self.request.user)
        return qs

    def perform_create(self, serializer):
        serializer.save(reporter=self.request.user)

    def perform_update(self, serializer):
        instance = serializer.save(resolved_by=self.request.user, resolved_at=timezone.now())
        return instance
