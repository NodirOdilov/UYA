"""Топ и детали объявлений."""
import logging

from aiogram import Router
from aiogram.filters import Command
from aiogram.types import Message

from bot.api_client import UyaApiClient
from bot.config import settings
from bot.keyboards import listing_actions, main_menu
from bot.utils.formatters import format_listing_short

logger = logging.getLogger(__name__)
router = Router()


@router.message(Command("featured"))
@router.message(lambda m: m.text and m.text.strip() == "Топ объявлений")
async def featured(message: Message) -> None:
    api = UyaApiClient()
    try:
        items = await api.featured(6)
        if not items:
            await message.answer("Каталог пуст.")
            return
        await message.answer("<b>Топ объявлений</b>", parse_mode="HTML")
        for item in items:
            lid = item.get("id")
            web = f"{settings.uya_web_url.rstrip('/')}/listing.html?id={lid}"
            await message.answer(
                format_listing_short(item, settings.uya_web_url),
                parse_mode="HTML",
                reply_markup=listing_actions(lid, web) if lid else None,
            )
    except Exception as e:
        logger.exception("featured: %s", e)
        await message.answer("Не удалось загрузить каталог.", reply_markup=main_menu())
