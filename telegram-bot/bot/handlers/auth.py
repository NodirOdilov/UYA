"""Авторизация через JWT API."""
import logging

from aiogram import F, Router
from aiogram.filters import Command
from aiogram.fsm.context import FSMContext
from aiogram.types import CallbackQuery, Message

from bot.api_client import UyaApiClient
from bot.handlers.start import cmd_start
from bot.keyboards import cancel_login, main_menu
from bot.services.session_store import clear_session, get_session, save_session
from bot.states import AuthStates

logger = logging.getLogger(__name__)
router = Router()


@router.message(Command("login"))
@router.message(F.text == "Войти")
async def login_start(message: Message, state: FSMContext) -> None:
    await state.set_state(AuthStates.waiting_email)
    await message.answer(
        "Введите email (например <code>demo@uya.uz</code>):",
        reply_markup=cancel_login(),
        parse_mode="HTML",
    )


@router.callback_query(F.data == "auth:cancel")
async def login_cancel(cb: CallbackQuery, state: FSMContext) -> None:
    await state.clear()
    await cb.message.edit_text("Вход отменён.")
    await cb.answer()


@router.message(AuthStates.waiting_email)
async def login_email(message: Message, state: FSMContext) -> None:
    email = (message.text or "").strip().lower()
    if "@" not in email:
        await message.answer("Укажите корректный email.")
        return
    await state.update_data(email=email)
    await state.set_state(AuthStates.waiting_password)
    await message.answer("Введите пароль:")


@router.message(AuthStates.waiting_password)
async def login_password(message: Message, state: FSMContext) -> None:
    data = await state.get_data()
    email = data.get("email", "")
    password = message.text or ""
    await state.clear()
    api = UyaApiClient()
    try:
        tokens = await api.login(email, password)
        await save_session(
            message.from_user.id,
            tokens["access"],
            tokens.get("refresh", ""),
            email,
        )
        await message.answer(
            f"Вы вошли как <b>{email}</b>.",
            reply_markup=main_menu(),
            parse_mode="HTML",
        )
    except Exception as e:
        logger.warning("login failed: %s", e)
        await message.answer("Неверный email или пароль. Попробуйте /login снова.")


@router.message(Command("logout"))
async def logout(message: Message) -> None:
    await clear_session(message.from_user.id)
    await message.answer("Вы вышли из аккаунта.", reply_markup=main_menu())


