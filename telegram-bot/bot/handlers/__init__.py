"""Регистрация роутеров."""
from aiogram import Router

from bot.handlers.auth import router as auth_router
from bot.handlers.callbacks import router as callbacks_router
from bot.handlers.favorites import router as favorites_router
from bot.handlers.listings import router as listings_router
from bot.handlers.messages import router as messages_router
from bot.handlers.notifications import router as notifications_router
from bot.handlers.profile import router as profile_router
from bot.handlers.search import router as search_router
from bot.handlers.start import router as start_router


def setup_routers() -> Router:
    root = Router()
    root.include_router(start_router)
    root.include_router(auth_router)
    root.include_router(profile_router)
    root.include_router(search_router)
    root.include_router(listings_router)
    root.include_router(favorites_router)
    root.include_router(notifications_router)
    root.include_router(messages_router)
    root.include_router(callbacks_router)
    return root
