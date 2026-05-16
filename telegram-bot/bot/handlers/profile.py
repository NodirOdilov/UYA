"""Профиль пользователя в Telegram."""
import logging

from aiogram import F, Router
from aiogram.filters import Command
from aiogram.types import Message

from bot.api_client import UyaApiClient
from bot.services.session_store import get_session

logger = logging.getLogger(__name__)
router = Router()


@router.message(Command("profile"))
@router.message(F.text == "Мой профиль")
async def show_profile(message: Message) -> None:
    session = await get_session(message.from_user.id)
    if not session:
        await message.answer("Сначала выполните вход: /login")
        return
    api = UyaApiClient(access_token=session["access"])
    try:
        profile = await api.profile()
        stats = await api.dashboard()
        await message.answer(
            "<b>Профиль Uya</b>\n"
            f"Имя: {profile.get('first_name', '')} {profile.get('last_name', '')}\n"
            f"Email: <code>{profile.get('email', '')}</code>\n"
            f"Город: {profile.get('city') or '—'}\n\n"
            f"Активных объявлений на платформе: <b>{stats.get('active_listings', '—')}</b>\n"
            f"Пользователей: <b>{stats.get('total_users', '—')}</b>",
            parse_mode="HTML",
        )
    except Exception as e:
        logger.exception("profile: %s", e)
        await message.answer("Не удалось загрузить профиль. Попробуйте /login снова.")
