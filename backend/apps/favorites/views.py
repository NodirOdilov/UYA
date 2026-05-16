from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import Favorite
from .serializers import FavoriteSerializer


class FavoriteViewSet(viewsets.ModelViewSet):
    """Избранное: добавить / удалить / список."""

    serializer_class = FavoriteSerializer
    permission_classes = [IsAuthenticated]
    http_method_names = ["get", "post", "delete"]

    def get_queryset(self):
        return Favorite.objects.filter(user=self.request.user).select_related("listing").prefetch_related(
            "listing__images", "listing__owner"
        )

    @action(detail=False, methods=["post"], url_path="toggle")
    def toggle(self, request):
        listing_id = request.data.get("listing_id")
        if not listing_id:
            return Response({"detail": "listing_id обязателен."}, status=status.HTTP_400_BAD_REQUEST)
        fav, created = Favorite.objects.get_or_create(user=request.user, listing_id=listing_id)
        if not created:
            fav.delete()
            return Response({"favorited": False})
        return Response({"favorited": True, "favorite": FavoriteSerializer(fav).data})
