"""API объявлений."""
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from apps.core.permissions import IsOwnerOrReadOnly

from .filters import ListingFilter
from .models import Listing
from .serializers import ListingDetailSerializer, ListingListSerializer, ListingWriteSerializer
from .services import (
    archive_listing,
    get_owner_statistics,
    get_similar_listings,
    publish_listing,
    record_listing_view,
)


class ListingViewSet(viewsets.ModelViewSet):
    """
    CRUD объявлений.
    GET /listings/ — публичный каталог (по умолчанию status=active).
  GET /listings/mine/ — объявления текущего пользователя.
    """

    filterset_class = ListingFilter
    search_fields = ["title", "description", "address", "neighborhood", "district_text"]
    ordering_fields = ["created_at", "price", "area", "views"]
    ordering = ["-created_at"]
    permission_classes = [IsOwnerOrReadOnly]

    def get_queryset(self):
        qs = Listing.objects.select_related("owner", "region", "district").prefetch_related("images")
        if self.action in ("list", "retrieve", "map_markers", "featured"):
            status_param = self.request.query_params.get("status")
            if status_param:
                qs = qs.filter(status=status_param)
            elif self.action == "list":
                qs = qs.filter(status=Listing.Status.ACTIVE)
        return qs

    def get_serializer_class(self):
        if self.action in ("create", "update", "partial_update"):
            return ListingWriteSerializer
        if self.action == "retrieve":
            return ListingDetailSerializer
        return ListingListSerializer

    def get_permissions(self):
        if self.action in ("list", "retrieve", "featured", "map_markers"):
            return [AllowAny()]
        if self.action == "create":
            return [IsAuthenticated()]
        return super().get_permissions()

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        viewer = request.user if request.user.is_authenticated else None
        if not viewer or instance.owner_id != viewer.id:
            record_listing_view(instance, viewer=viewer, request=request)
        serializer = self.get_serializer(instance)
        return Response(serializer.data)

    @action(detail=False, methods=["get"], permission_classes=[IsAuthenticated])
    def mine(self, request):
        """Все объявления текущего пользователя (любой статус)."""
        qs = self.get_queryset().filter(owner=request.user)
        page = self.paginate_queryset(qs)
        ser = ListingListSerializer(page or qs, many=True, context={"request": request})
        if page is not None:
            return self.get_paginated_response(ser.data)
        return Response(ser.data)

    @action(detail=False, methods=["get"], permission_classes=[AllowAny])
    def featured(self, request):
        """Топ объявлений для главной (8 шт.)."""
        limit = min(int(request.query_params.get("limit", 8)), 24)
        qs = (
            self.get_queryset()
            .filter(status=Listing.Status.ACTIVE)
            .order_by("-is_featured", "-promoted_until", "-published_at", "-created_at")[:limit]
        )
        return Response(ListingListSerializer(qs, many=True, context={"request": request}).data)

    @action(detail=False, methods=["get"], permission_classes=[AllowAny], url_path="map-markers")
    def map_markers(self, request):
        """Координаты для карты (после фильтрации)."""
        qs = self.filter_queryset(self.get_queryset().filter(status=Listing.Status.ACTIVE))
        markers = []
        for item in qs[:500]:
            lat, lng = item.latitude, item.longitude
            if lat is None or lng is None:
                continue
            markers.append(
                {
                    "id": item.id,
                    "title": item.title,
                    "lat": float(lat),
                    "lng": float(lng),
                    "price": item.price,
                    "currency": item.currency,
                }
            )
        return Response(markers)

    @action(detail=True, methods=["post"], permission_classes=[IsAuthenticated])
    def publish(self, request, pk=None):
        """Отправить на модерацию / повторная публикация."""
        listing = self.get_object()
        if listing.owner != request.user:
            return Response({"detail": "Нет доступа."}, status=status.HTTP_403_FORBIDDEN)
        try:
            publish_listing(listing, request.user)
        except PermissionError as e:
            return Response({"detail": str(e)}, status=status.HTTP_403_FORBIDDEN)
        return Response(ListingDetailSerializer(listing).data)

    @action(detail=True, methods=["post"], permission_classes=[IsAuthenticated])
    def archive(self, request, pk=None):
        """Снять объявление с публикации."""
        listing = self.get_object()
        try:
            archive_listing(listing, request.user)
        except PermissionError as e:
            return Response({"detail": str(e)}, status=status.HTTP_403_FORBIDDEN)
        return Response(ListingDetailSerializer(listing).data)

    @action(detail=True, methods=["get"], permission_classes=[AllowAny])
    def similar(self, request, pk=None):
        """Похожие объявления."""
        listing = self.get_object()
        limit = min(int(request.query_params.get("limit", 8)), 24)
        similar = get_similar_listings(listing, limit=limit)
        return Response(
            ListingListSerializer(similar, many=True, context={"request": request}).data
        )

    @action(detail=False, methods=["get"], permission_classes=[IsAuthenticated])
    def owner_stats(self, request):
        """Статистика объявлений текущего пользователя."""
        return Response(get_owner_statistics(request.user))
