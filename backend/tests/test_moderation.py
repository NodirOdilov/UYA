"""Тесты модерации."""
from django.contrib.auth import get_user_model
from django.test import TestCase

from apps.listings.models import Listing
from apps.moderation.services import approve_listing, enqueue_listing

User = get_user_model()


class ModerationServiceTest(TestCase):
    def setUp(self):
        self.owner = User.objects.create_user(
            email="owner@uya.uz",
            password="pass",
            first_name="O",
            last_name="W",
        )
        self.moderator = User.objects.create_user(
            email="mod@uya.uz",
            password="pass",
            first_name="M",
            last_name="O",
            role=User.Role.MODERATOR,
            is_staff=True,
        )
        self.listing = Listing.objects.create(
            owner=self.owner,
            title="Moderation test",
            property_type=Listing.PropertyType.KVARTIRA,
            purpose=Listing.Purpose.IJARA,
            price=1_000_000,
            rooms=1,
            bathrooms=1,
            area=40,
            status=Listing.Status.REVIEW,
        )

    def test_enqueue_and_approve(self):
        item = enqueue_listing(self.listing)
        self.assertEqual(item.state, "pending")
        approved = approve_listing(self.listing, self.moderator, "OK")
        self.assertEqual(approved.status, Listing.Status.ACTIVE)
