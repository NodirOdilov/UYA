"""Обработка inline-callback кнопок."""
import logging

from aiogram import F, Router
from aiogram.types import CallbackQuery

from bot.api_client import UyaApiClient
from bot.config import settings
from bot.keyboards import listing_actions
from bot.services.session_store import get_session

logger = logging.getLogger(__name__)
router = Router()


@router.callback_query(F.data.startswith("search:"))
async def on_search_callback(query: CallbackQuery) -> None:
    await query.answer()
    data = query.data.split(":", 1)[1]
    await query.message.answer(f"Фильтр применён: <b>{data}</b>. Используйте /search для полного поиска.", parse_mode="HTML")


@router.callback_query(F.data.startswith("fav:"))
async def on_favorite_callback(query: CallbackQuery) -> None:
    listing_id = int(query.data.split(":")[1])
    session = await get_session(query.from_user.id)
    if not session:
        await query.answer("Сначала войдите: /login", show_alert=True)
        return
    api = UyaApiClient(access_token=session["access"])
    try:
        result = await api.toggle_favorite(listing_id)
        favorited = result.get("favorited", True)
        await query.answer("Добавлено в избранное" if favorited else "Удалено из избранного")
    except Exception as e:
        logger.exception("fav callback: %s", e)
        await query.answer("Ошибка избранного", show_alert=True)


@router.callback_query(F.data == "auth:cancel")
async def on_auth_cancel(query: CallbackQuery) -> None:
    await query.answer("Отменено")
    await query.message.answer("Вход отменён.")
