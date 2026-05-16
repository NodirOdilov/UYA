"""Хранение JWT по telegram user id."""
from __future__ import annotations

import json
import logging
from typing import Any

from bot.config import settings

logger = logging.getLogger(__name__)

_memory: dict[int, dict[str, Any]] = {}
_redis = None


async def _get_redis():
    global _redis
    if _redis is not None:
        return _redis
    if not settings.redis_url:
        return None
    try:
        import redis.asyncio as aioredis

        _redis = aioredis.from_url(settings.redis_url, decode_responses=True)
        return _redis
    except Exception as e:
        logger.warning("Redis недоступен, сессии в памяти: %s", e)
        return None


async def save_session(telegram_id: int, access: str, refresh: str, email: str) -> None:
    payload = {"access": access, "refresh": refresh, "email": email}
    r = await _get_redis()
    if r:
        await r.setex(f"uya:tg:{telegram_id}", 86400 * 7, json.dumps(payload))
    else:
        _memory[telegram_id] = payload


async def get_session(telegram_id: int) -> dict | None:
    r = await _get_redis()
    if r:
        raw = await r.get(f"uya:tg:{telegram_id}")
        if raw:
            return json.loads(raw)
        return None
    return _memory.get(telegram_id)


async def clear_session(telegram_id: int) -> None:
    r = await _get_redis()
    if r:
        await r.delete(f"uya:tg:{telegram_id}")
    _memory.pop(telegram_id, None)
