"""Поиск объявлений."""
import logging

from aiogram import F, Router
from aiogram.filters import Command
from aiogram.fsm.context import FSMContext
from aiogram.types import CallbackQuery, Message

from bot.api_client import UyaApiClient
from bot.config import settings
from bot.keyboards import main_menu, search_filters
from bot.states import SearchStates
from bot.utils.formatters import format_listing_short

logger = logging.getLogger(__name__)
router = Router()

_search_ctx: dict[int, dict] = {}


@router.message(Command("search"))
@router.message(F.text == "Поиск жилья")
async def search_start(message: Message, state: FSMContext) -> None:
    _search_ctx[message.from_user.id] = {}
    await message.answer(
        "Выберите фильтры или введите текст для поиска:",
        reply_markup=search_filters(),
    )
    await state.set_state(SearchStates.waiting_query)


@router.callback_query(F.data.startswith("search:"))
async def search_callback(cb: CallbackQuery, state: FSMContext) -> None:
    uid = cb.from_user.id
    ctx = _search_ctx.setdefault(uid, {})
    action = cb.data.split(":", 1)[1]
    if action in ("ijara", "sotish"):
        ctx["purpose"] = action
        await cb.answer(f"Тип: {'аренда' if action == 'ijara' else 'продажа'}")
        return
    if action == "run":
        await cb.answer()
        await _send_search_results(cb.message, ctx)
        await state.clear()
        return
    await cb.answer()


@router.callback_query(F.data.startswith("type:"))
async def type_callback(cb: CallbackQuery) -> None:
    uid = cb.from_user.id
    ctx = _search_ctx.setdefault(uid, {})
    ctx["property_type"] = cb.data.split(":", 1)[1]
    await cb.answer("Тип жилья выбран")


@router.message(SearchStates.waiting_query)
async def search_text(message: Message, state: FSMContext) -> None:
    uid = message.from_user.id
    ctx = _search_ctx.setdefault(uid, {})
    ctx["search"] = (message.text or "").strip()
    await _send_search_results(message, ctx)
    await state.clear()


async def _send_search_results(message: Message, ctx: dict) -> None:
    api = UyaApiClient()
    params = {"page_size": 5}
    if ctx.get("purpose"):
        params["purpose"] = ctx["purpose"]
    if ctx.get("property_type"):
        params["property_type"] = ctx["property_type"]
    if ctx.get("search"):
        params["search"] = ctx["search"]
    try:
        data = await api.listings(**params)
        results = data.get("results", data) if isinstance(data, dict) else data
        if not results:
            await message.answer("Ничего не найдено. Измените фильтры.", reply_markup=main_menu())
            return
        await message.answer(f"Найдено (показано {len(results[:5])}):")
        for item in results[:5]:
            lid = item.get("id")
            text = format_listing_short(item, settings.uya_web_url)
            from bot.keyboards import listing_actions

            web = f"{settings.uya_web_url.rstrip('/')}/listing.html?id={lid}"
            await message.answer(
                text,
                parse_mode="HTML",
                reply_markup=listing_actions(lid, web) if lid else None,
            )
    except Exception as e:
        logger.exception("search: %s", e)
        await message.answer("Ошибка API. Убедитесь, что backend запущен.")
