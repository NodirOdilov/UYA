"""Загрузка регионов и районов из справочника tumanlar."""
from django.core.management.base import BaseCommand
from django.utils.text import slugify

from apps.geo.data.tumanlar import TUMANLAR
from apps.geo.models import District, Region


class Command(BaseCommand):
    help = "Загрузить вилояты и туманы Узбекистана"

    def handle(self, *args, **options):
        created_r = 0
        created_d = 0
        for i, (region_name, districts) in enumerate(TUMANLAR.items()):
            slug = slugify(region_name) or f"region-{i}"
            region, r_created = Region.objects.update_or_create(
                name=region_name,
                defaults={"slug": slug, "sort_order": i},
            )
            if r_created:
                created_r += 1
            for dname in districts:
                dslug = slugify(dname) or slugify(f"{region_name}-{dname}")
                _, d_created = District.objects.update_or_create(
                    region=region,
                    name=dname,
                    defaults={"slug": dslug[:220]},
                )
                if d_created:
                    created_d += 1
        self.stdout.write(
            self.style.SUCCESS(f"Готово: регионов +{created_r}, районов +{created_d}")
        )
