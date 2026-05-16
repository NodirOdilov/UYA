"""Тесты служебных эндпоинтов."""
from django.test import TestCase
from rest_framework.test import APIClient


class HealthAPITest(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_health_returns_ok(self):
        response = self.client.get("/api/v1/health/")
        self.assertEqual(response.status_code, 200)
        self.assertIn("status", response.json())
        self.assertIn("version", response.json())

    def test_stats_returns_extended_fields(self):
        response = self.client.get("/api/v1/stats/")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn("active_listings", data)
        self.assertIn("total_users", data)
