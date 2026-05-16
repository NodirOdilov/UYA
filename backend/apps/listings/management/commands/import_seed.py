"""
Импорт seed-listings.json и seed-users.json в PostgreSQL/SQLite.
Идемпотентно по external_id / owner external_id.
"""
import json
import re
from datetime import datetime
from pathlib import Path

from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.db import transaction

from apps.geo.models import District, Region
from apps.listings.models import Listing, ListingImage

User = get_user_model()


def parse_price(raw):
    if isinstance(raw, (int, float)):
        return int(raw)
    s = re.sub(r"[^\d]", "", str(raw))
    return int(s) if s else 0


class Command(BaseCommand):
    help = "Импорт демо-объявлений и пользователей из JSON"

    def add_arguments(self, parser):
        parser.add_argument("--limit", type=int, default=0, help="Ограничить число объявлений (0 = все)")
        parser.add_argument("--users-only", action="store_true")
        parser.add_argument("--listings-only", action="store_true")

    def handle(self, *args, **options):
        users_path = Path(settings.SEED_USERS_PATH)
        listings_path = Path(settings.SEED_LISTINGS_PATH)
        limit = options["limit"]

        if not options["listings_only"]:
            self._import_users(users_path)
        if not options["users_only"]:
            self._import_listings(listings_path, limit)

    @transaction.atomic
    def _import_users(self, path):
        if not path.exists():
            self.stderr.write(f"Файл не найден: {path}")
            return
        data = json.loads(path.read_text(encoding="utf-8"))
        n = 0
        for row in data:
            ext = row.get("id") or row.get("external_id")
            if not ext:
                continue
            ext = str(ext)
            email = row.get("email") or f"{ext}@seed.uya.uz"
            defaults = {
                "first_name": row.get("name", "User")[:120],
                "last_name": row.get("surname", "")[:120] or "Seed",
                "phone": row.get("phone") or None,
                "city": row.get("city", "")[:200],
                "bio": row.get("bio", "")[:2000],
                "external_id": ext,
            }
            user, created = User.objects.update_or_create(
                email=email,
                defaults=defaults,
            )
            if created:
                user.set_unusable_password()
                user.save(update_fields=["password"])
            n += 1
        self.stdout.write(self.style.SUCCESS(f"Пользователи seed: обработано {n}"))

    @transaction.atomic
    def _import_listings(self, path, limit):
        if not path.exists():
            self.stderr.write(f"Файл не найден: {path}")
            return
        data = json.loads(path.read_text(encoding="utf-8"))
        if limit > 0:
            data = data[:limit]

        owner_cache = {}
        created = 0
        updated = 0

        for row in data:
            ext_id = row.get("id")
            owner_ext = str(row.get("ownerId", "seller-0001"))
            owner = owner_cache.get(owner_ext)
            if not owner:
                owner = User.objects.filter(external_id=owner_ext).first()
                if not owner:
                    owner, _ = User.objects.get_or_create(
                        email=f"{owner_ext}@seed.uya.uz",
                        defaults={
                            "first_name": "Seller",
                            "last_name": owner_ext,
                            "external_id": owner_ext,
                        },
                    )
                    owner.set_unusable_password()
                    owner.save()
                owner_cache[owner_ext] = owner

            region = Region.objects.filter(name=row.get("province", "")).first()
            district = None
            if region:
                district = District.objects.filter(
                    region=region, name=row.get("district", "")
                ).first()

            pub = None
            if row.get("date"):
                try:
                    pub = datetime.strptime(row["date"], "%Y-%m-%d").date()
                except ValueError:
                    pass

            defaults = {
                "owner": owner,
                "title": row.get("title", "")[:500],
                "property_type": row.get("type", Listing.PropertyType.KVARTIRA),
                "purpose": row.get("purpose", Listing.Purpose.IJARA),
                "price": parse_price(row.get("price")),
                "currency": row.get("currency", "UZS"),
                "rooms": int(row.get("rooms") or 1),
                "bathrooms": int(row.get("bathrooms") or 1),
                "area": int(row.get("area") or 1),
                "floor": str(row.get("floor", ""))[:10],
                "max_floor": str(row.get("maxFloor", ""))[:10],
                "region": region,
                "district": district,
                "province_text": row.get("province", "")[:200],
                "district_text": row.get("district", "")[:200],
                "neighborhood": row.get("neighborhood", "")[:200],
                "address": row.get("address", "")[:500],
                "landmark": row.get("landmark", "")[:300],
                "metro": row.get("metro", "")[:120],
                "condition": row.get("condition", "")[:20],
                "furniture": row.get("furniture", "")[:20],
                "audience": row.get("audience", "")[:20],
                "description": row.get("description", ""),
                "amenities": row.get("amenities") or [],
                "nearby": row.get("nearby") or [],
                "status": row.get("status", Listing.Status.ACTIVE),
                "views": int(row.get("views") or 0),
                "published_at": pub,
                "latitude": row.get("lat"),
                "longitude": row.get("lng"),
            }

            listing, was_created = Listing.objects.update_or_create(
                external_id=ext_id,
                defaults=defaults,
            )
            if was_created:
                created += 1
            else:
                updated += 1

            urls = row.get("imageUrls") or []
            if row.get("imageUrl") and row["imageUrl"] not in urls:
                urls = [row["imageUrl"]] + urls
            if urls and not listing.images.exists():
                for i, url in enumerate(urls[:10]):
                    ListingImage.objects.create(
                        listing=listing,
                        external_url=url,
                        sort_order=i,
                        is_primary=(i == 0),
                    )

        self.stdout.write(
            self.style.SUCCESS(f"Объявления: создано {created}, обновлено {updated}")
        )
