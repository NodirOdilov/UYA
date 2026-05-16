"""Команды /start и главное меню."""
import logging

from aiogram import F, Router
from aiogram.filters import Command, CommandStart
from aiogram.types import Message

from bot.api_client import UyaApiClient
from bot.config import settings
from bot.keyboards import main_menu

logger = logging.getLogger(__name__)
router = Router()


@router.message(CommandStart())
async def cmd_start(message: Message) -> None:
    api = UyaApiClient()
    stats_line = ""
    try:
        stats = await api.stats()
        stats_line = f"\nАктивных объявлений: <b>{stats.get('active_listings', '—')}</b>"
    except Exception as e:
        logger.debug("stats: %s", e)

    await message.answer(
        "<b>Uya Platform</b> — жильё без посредников.\n"
        "Поиск, избранное и профиль прямо в Telegram."
        f"{stats_line}\n\n"
        f"Сайт: {settings.uya_web_url}",
        reply_markup=main_menu(),
        parse_mode="HTML",
    )


@router.message(Command("help"))
@router.message(F.text == "Помощь")
async def cmd_help(message: Message) -> None:
    await message.answer(
        "<b>Команды</b>\n"
        "/start — главное меню\n"
        "/search — поиск\n"
        "/featured — топ объявлений\n"
        "/login — вход в аккаунт\n"
        "/logout — выход\n"
        "/profile — профиль\n"
        "/notifications — уведомления\n"
        "/messages — диалоги\n\n"
        "Демо: <code>demo@uya.uz</code> / <code>password123</code>",
        parse_mode="HTML",
    )
