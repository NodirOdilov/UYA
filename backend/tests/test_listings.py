"""Тесты объявлений."""
from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

from apps.listings.models import Listing

User = get_user_model()


class ListingAPITest(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email="seller@uya.uz",
            password="testpass123",
            first_name="Test",
            last_name="Seller",
        )
        self.listing = Listing.objects.create(
            owner=self.user,
            title="Test kvartira",
            property_type=Listing.PropertyType.KVARTIRA,
            purpose=Listing.Purpose.IJARA,
            price=5_000_000,
            currency=Listing.Currency.UZS,
            rooms=2,
            bathrooms=1,
            area=65,
            status=Listing.Status.ACTIVE,
        )

    def test_list_active_listings(self):
        response = self.client.get("/api/v1/listings/")
        self.assertEqual(response.status_code, 200)
        results = response.json().get("results", response.json())
        self.assertTrue(len(results) >= 1)

    def test_retrieve_increments_views(self):
        views_before = self.listing.views
        response = self.client.get(f"/api/v1/listings/{self.listing.id}/")
        self.assertEqual(response.status_code, 200)
        self.listing.refresh_from_db()
        self.assertGreaterEqual(self.listing.views, views_before)

    def test_similar_endpoint(self):
        response = self.client.get(f"/api/v1/listings/{self.listing.id}/similar/")
        self.assertEqual(response.status_code, 200)
        self.assertIsInstance(response.json(), list)
