"""Сообщения и диалоги в Telegram."""
import logging

from aiogram import F, Router
from aiogram.filters import Command
from aiogram.types import Message

from bot.api_client import UyaApiClient
from bot.services.session_store import get_session

logger = logging.getLogger(__name__)
router = Router()


@router.message(Command("messages"))
@router.message(F.text == "Сообщения")
async def list_conversations(message: Message) -> None:
    session = await get_session(message.from_user.id)
    if not session:
        await message.answer("Войдите в аккаунт: /login")
        return
    api = UyaApiClient(access_token=session["access"])
    try:
        data = await api.conversations()
        items = data.get("results", data) if isinstance(data, dict) else data
        if not items:
            await message.answer("Диалогов пока нет. Напишите владельцу с сайта или в приложении.")
            return
        lines = ["<b>Ваши диалоги</b>\n"]
        for c in items[:8]:
            listing = c.get("listing_title") or c.get("listing", {}).get("title", "Объявление")
            lines.append(f"• {listing} (id={c.get('id')})")
        await message.answer("\n".join(lines), parse_mode="HTML")
    except Exception as e:
        logger.exception("messages: %s", e)
        await message.answer("Ошибка загрузки диалогов.")
