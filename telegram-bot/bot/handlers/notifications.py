"""Уведомления пользователя в Telegram."""
import logging

from aiogram import F, Router
from aiogram.filters import Command
from aiogram.types import Message

from bot.api_client import UyaApiClient
from bot.services.session_store import get_session

logger = logging.getLogger(__name__)
router = Router()


@router.message(Command("notifications"))
@router.message(F.text == "Уведомления")
async def list_notifications(message: Message) -> None:
    session = await get_session(message.from_user.id)
    if not session:
        await message.answer("Войдите в аккаунт: /login")
        return
    api = UyaApiClient(access_token=session["access"])
    try:
        data = await api.notifications()
        items = data.get("results", data) if isinstance(data, dict) else data
        if not items:
            await message.answer("Уведомлений пока нет.")
            return
        lines = ["<b>Последние уведомления</b>\n"]
        for n in items[:10]:
            title = n.get("title", "—")
            body = (n.get("body") or "")[:80]
            lines.append(f"• <b>{title}</b>\n  {body}")
        await message.answer("\n".join(lines), parse_mode="HTML")
    except Exception as e:
        logger.exception("notifications: %s", e)
        await message.answer("Ошибка загрузки уведомлений.")
