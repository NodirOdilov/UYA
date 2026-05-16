"""API модерации (модераторы и администраторы)."""
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from apps.core.permissions import IsModeratorOrAdmin
from apps.listings.models import Listing

from .models import ModerationAction, ModerationQueue
from .serializers import (
    ModerationActionSerializer,
    ModerationDecisionSerializer,
    ModerationQueueSerializer,
)
from .services import approve_listing, assign_next, reject_listing


class ModerationQueueViewSet(viewsets.ReadOnlyModelViewSet):
    """Очередь модерации."""

    queryset = ModerationQueue.objects.select_related("listing", "assigned_to").prefetch_related(
        "listing__images"
    )
    serializer_class = ModerationQueueSerializer
    permission_classes = [IsModeratorOrAdmin]

    def get_queryset(self):
        qs = super().get_queryset()
        state = self.request.query_params.get("state")
        if state:
            qs = qs.filter(state=state)
        return qs

    @action(detail=False, methods=["post"])
    def assign(self, request):
        """Взять следующее объявление из очереди."""
        item = assign_next(request.user)
        if not item:
            return Response({"detail": "Очередь пуста."}, status=status.HTTP_404_NOT_FOUND)
        return Response(ModerationQueueSerializer(item).data)

    @action(detail=True, methods=["post"], url_path="approve")
    def approve(self, request, pk=None):
        ser = ModerationDecisionSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        item = self.get_object()
        listing = approve_listing(item.listing, request.user, ser.validated_data.get("comment", ""))
        return Response({"status": listing.status, "listing_id": listing.id})

    @action(detail=True, methods=["post"], url_path="reject")
    def reject(self, request, pk=None):
        ser = ModerationDecisionSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        item = self.get_object()
        listing = reject_listing(item.listing, request.user, ser.validated_data.get("comment", ""))
        return Response({"status": listing.status, "listing_id": listing.id})


class ModerationActionViewSet(viewsets.ReadOnlyModelViewSet):
    """История действий модерации."""

    queryset = ModerationAction.objects.select_related("listing", "moderator")
    serializer_class = ModerationActionSerializer
    permission_classes = [IsModeratorOrAdmin]

    def get_queryset(self):
        qs = super().get_queryset()
        listing_id = self.request.query_params.get("listing")
        if listing_id:
            qs = qs.filter(listing_id=listing_id)
        return qs.order_by("-created_at")[:200]
