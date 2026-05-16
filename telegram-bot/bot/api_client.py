"""HTTP-клиент к Django REST API Uya."""
from __future__ import annotations

import logging
from typing import Any

import aiohttp

from bot.config import settings

logger = logging.getLogger(__name__)


class UyaApiClient:
    """Асинхронный клиент API v1."""

    def __init__(self, access_token: str | None = None) -> None:
        self._token = access_token
        self._root = settings.api_root

    def with_token(self, token: str | None) -> UyaApiClient:
        return UyaApiClient(access_token=token)

    def _headers(self, auth: bool = True) -> dict[str, str]:
        h = {"Accept": "application/json", "Content-Type": "application/json"}
        if auth and self._token:
            h["Authorization"] = f"Bearer {self._token}"
        return h

    async def _request(
        self,
        method: str,
        path: str,
        *,
        params: dict | None = None,
        json: dict | None = None,
        auth: bool = True,
    ) -> Any:
        url = f"{self._root}{path if path.startswith('/') else '/' + path}"
        async with aiohttp.ClientSession() as session:
            async with session.request(
                method,
                url,
                params=params,
                json=json,
                headers=self._headers(auth=auth),
                timeout=aiohttp.ClientTimeout(total=30),
            ) as resp:
                if resp.status == 204:
                    return None
                data = await resp.json(content_type=None)
                if resp.status >= 400:
                    detail = data.get("detail") if isinstance(data, dict) else str(data)
                    raise aiohttp.ClientResponseError(
                        resp.request_info,
                        resp.history,
                        status=resp.status,
                        message=str(detail),
                    )
                return data

    async def health(self) -> dict:
        return await self._request("GET", "/health/", auth=False)

    async def stats(self) -> dict:
        return await self._request("GET", "/stats/", auth=False)

    async def login(self, email: str, password: str) -> dict:
        return await self._request(
            "POST",
            "/auth/login/",
            json={"email": email, "password": password},
            auth=False,
        )

    async def profile(self) -> dict:
        return await self._request("GET", "/auth/profile/")

    async def featured(self, limit: int = 6) -> list:
        return await self._request("GET", "/listings/featured/", params={"limit": limit}, auth=False)

    async def listings(self, **params) -> dict:
        return await self._request("GET", "/listings/", params=params, auth=False)

    async def listing(self, listing_id: int) -> dict:
        return await self._request("GET", f"/listings/{listing_id}/", auth=False)

    async def favorites(self) -> dict:
        return await self._request("GET", "/favorites/", params={"page_size": 20})

    async def toggle_favorite(self, listing_id: int) -> dict:
        return await self._request("POST", "/favorites/toggle/", json={"listing_id": listing_id})

    async def regions(self) -> list:
        return await self._request("GET", "/geo/regions/", auth=False)

    async def dashboard(self) -> dict:
        return await self._request("GET", "/analytics/dashboard/", auth=False)

    async def notifications(self) -> dict:
        return await self._request("GET", "/notifications/", params={"page_size": 15})

    async def conversations(self) -> dict:
        return await self._request("GET", "/messages/", params={"page_size": 15})

    async def saved_searches(self) -> dict:
        return await self._request("GET", "/subscriptions/saved-searches/")

    async def payment_plans(self) -> list:
        data = await self._request("GET", "/payments/plans/", auth=False)
        return data.get("results", data) if isinstance(data, dict) else data

    async def track_event(self, event_type: str, listing_id: int | None = None) -> dict:
        payload = {"event_type": event_type, "channel": "telegram"}
        if listing_id:
            payload["listing_id"] = listing_id
        return await self._request("POST", "/analytics/track/", json=payload, auth=False)
