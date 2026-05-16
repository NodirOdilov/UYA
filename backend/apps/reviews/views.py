"""API отзывов."""
from django.db.models import Avg, Count
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from apps.core.permissions import IsOwnerOrReadOnly

from .models import ListingReview, OwnerReview
from .serializers import (
    ListingReviewSerializer,
    ListingReviewWriteSerializer,
    OwnerReviewSerializer,
)


class ListingReviewViewSet(viewsets.ModelViewSet):
    """CRUD отзывов на объявления."""

    queryset = ListingReview.objects.select_related("author", "listing")
    permission_classes = [IsOwnerOrReadOnly]

    def get_serializer_class(self):
        if self.action in ("create", "update", "partial_update"):
            return ListingReviewWriteSerializer
        return ListingReviewSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        listing_id = self.request.query_params.get("listing")
        if listing_id:
            qs = qs.filter(listing_id=listing_id)
        if self.action in ("list", "retrieve"):
            qs = qs.filter(is_approved=True, is_visible=True)
        return qs

    def get_permissions(self):
        if self.action in ("list", "retrieve", "summary"):
            return [AllowAny()]
        if self.action == "create":
            return [IsAuthenticated()]
        return super().get_permissions()

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)

    @action(detail=False, methods=["get"], permission_classes=[AllowAny])
    def summary(self, request):
        """Сводка рейтинга по объявлению."""
        listing_id = request.query_params.get("listing")
        if not listing_id:
            return Response({"detail": "Параметр listing обязателен."}, status=status.HTTP_400_BAD_REQUEST)
        agg = ListingReview.objects.filter(
            listing_id=listing_id, is_approved=True, is_visible=True
        ).aggregate(avg=Avg("rating"), count=Count("id"))
        return Response(
            {
                "listing_id": int(listing_id),
                "average_rating": round(agg["avg"] or 0, 2),
                "reviews_count": agg["count"] or 0,
            }
        )


class OwnerReviewViewSet(viewsets.ModelViewSet):
    """Отзывы на владельцев."""

    queryset = OwnerReview.objects.select_related("author", "owner")
    serializer_class = OwnerReviewSerializer
    permission_classes = [IsOwnerOrReadOnly]

    def get_queryset(self):
        qs = super().get_queryset().filter(is_approved=True)
        owner_id = self.request.query_params.get("owner")
        if owner_id:
            qs = qs.filter(owner_id=owner_id)
        return qs

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [AllowAny()]
        if self.action == "create":
            return [IsAuthenticated()]
        return super().get_permissions()

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)
