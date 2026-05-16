from rest_framework import viewsets
from rest_framework.permissions import AllowAny

from .models import District, Region
from .serializers import DistrictSerializer, RegionSerializer


class RegionViewSet(viewsets.ReadOnlyModelViewSet):
    """Список регионов с районами."""

    queryset = Region.objects.prefetch_related("districts").all()
    serializer_class = RegionSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"


class DistrictViewSet(viewsets.ReadOnlyModelViewSet):
    """Районы (фильтр ?region=slug)."""

    serializer_class = DistrictSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"

    def get_queryset(self):
        qs = District.objects.select_related("region").all()
        region = self.request.query_params.get("region")
        if region:
            qs = qs.filter(region__slug=region)
        return qs
