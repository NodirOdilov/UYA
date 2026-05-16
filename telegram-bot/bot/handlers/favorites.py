"""Избранное."""
import logging

from aiogram import F, Router
from aiogram.types import CallbackQuery, Message

from bot.api_client import UyaApiClient
from bot.config import settings
from bot.keyboards import main_menu
from bot.services.session_store import get_session
from bot.utils.formatters import format_listing_short

logger = logging.getLogger(__name__)
router = Router()


@router.message(lambda m: m.text and m.text.strip() == "Избранное")
async def favorites_list(message: Message) -> None:
    session = await get_session(message.from_user.id)
    if not session:
        await message.answer("Войдите через /login, чтобы видеть избранное.")
        return
    api = UyaApiClient(session["access"])
    try:
        data = await api.favorites()
        results = data.get("results", []) if isinstance(data, dict) else []
        if not results:
            await message.answer("Избранное пусто.")
            return
        await message.answer("<b>Избранное</b>", parse_mode="HTML")
        for fav in results[:10]:
            listing = fav.get("listing") or fav
            await message.answer(
                format_listing_short(listing, settings.uya_web_url),
                parse_mode="HTML",
            )
    except Exception as e:
        logger.warning("favorites: %s", e)
        await message.answer("Ошибка загрузки. Войдите снова: /login", reply_markup=main_menu())


@router.callback_query(F.data.startswith("fav:"))
async def toggle_favorite(cb: CallbackQuery) -> None:
    session = await get_session(cb.from_user.id)
    if not session:
        await cb.answer("Сначала /login", show_alert=True)
        return
    lid = int(cb.data.split(":", 1)[1])
    api = UyaApiClient(session["access"])
    try:
        res = await api.toggle_favorite(lid)
        favorited = res.get("favorited", res.get("added"))
        await cb.answer("Добавлено в избранное" if favorited else "Убрано из избранного")
    except Exception as e:
        logger.warning("toggle fav: %s", e)
        await cb.answer("Ошибка", show_alert=True)
