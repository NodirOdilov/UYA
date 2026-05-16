"""Фильтры поиска объявлений (совместимы с search-page.js)."""
import django_filters
from django.conf import settings
from django.db.models import Q

from .models import Listing


class ListingFilter(django_filters.FilterSet):
    purpose = django_filters.CharFilter(field_name="purpose")
    property_type = django_filters.CharFilter(field_name="property_type")
    rooms = django_filters.CharFilter(method="filter_rooms")
    region = django_filters.CharFilter(field_name="region__slug")
    province = django_filters.CharFilter(field_name="province_text", lookup_expr="icontains")
    district = django_filters.CharFilter(method="filter_district")
    price_min = django_filters.NumberFilter(method="filter_price_min")
    price_max = django_filters.NumberFilter(method="filter_price_max")
    area_min = django_filters.NumberFilter(field_name="area", lookup_expr="gte")
    area_max = django_filters.NumberFilter(field_name="area", lookup_expr="lte")
    q = django_filters.CharFilter(method="filter_search")
    status = django_filters.CharFilter(field_name="status")

    class Meta:
        model = Listing
        fields = ["purpose", "property_type", "rooms", "region", "province", "district", "status"]

    def filter_rooms(self, queryset, name, value):
        if not value:
            return queryset
        if value == "4+":
            return queryset.filter(rooms__gte=4)
        try:
            return queryset.filter(rooms=int(value))
        except ValueError:
            return queryset

    def filter_district(self, queryset, name, value):
        if not value:
            return queryset
        value = value.strip()
        return queryset.filter(
            Q(district_text__icontains=value) | Q(district__name__icontains=value)
        )

    def _price_uzs_annotation(self, queryset):
        rate = settings.USD_TO_UZS_RATE
        # Фильтрация через Q: USD * rate, UZS as is
        return queryset

    def filter_price_min(self, queryset, name, value):
        if value is None:
            return queryset
        rate = settings.USD_TO_UZS_RATE
        return queryset.filter(
            Q(currency="UZS", price__gte=value)
            | Q(currency="USD", price__gte=value / rate)
        )

    def filter_price_max(self, queryset, name, value):
        if not value:
            return queryset
        rate = settings.USD_TO_UZS_RATE
        return queryset.filter(
            Q(currency="UZS", price__lte=value)
            | Q(currency="USD", price__lte=value / rate)
        )

    def filter_search(self, queryset, name, value):
        if not value or not value.strip():
            return queryset
        q = value.strip()
        return queryset.filter(
            Q(title__icontains=q)
            | Q(description__icontains=q)
            | Q(district_text__icontains=q)
            | Q(address__icontains=q)
            | Q(neighborhood__icontains=q)
        )
