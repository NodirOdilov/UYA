"""API сохранённых поисков."""
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import SavedSearch
from .serializers import SavedSearchSerializer
from .services import run_saved_search_preview


class SavedSearchViewSet(viewsets.ModelViewSet):
    """CRUD сохранённых поисков текущего пользователя."""

    serializer_class = SavedSearchSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return SavedSearch.objects.filter(user=self.request.user).order_by("-created_at")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=True, methods=["get"])
    def preview(self, request, pk=None):
        """Предпросмотр объявлений по сохранённому фильтру."""
        saved = self.get_object()
        results = run_saved_search_preview(saved)
        return Response({"count": len(results), "results": results[:20]})

    @action(detail=True, methods=["post"])
    def toggle(self, request, pk=None):
        """Включить/выключить подписку."""
        saved = self.get_object()
        saved.is_active = not saved.is_active
        saved.save(update_fields=["is_active", "updated_at"])
        return Response(SavedSearchSerializer(saved).data)
