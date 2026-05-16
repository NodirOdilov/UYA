"""Клавиатуры Telegram."""
from aiogram.types import InlineKeyboardButton, InlineKeyboardMarkup, ReplyKeyboardMarkup, KeyboardButton


def main_menu() -> ReplyKeyboardMarkup:
    return ReplyKeyboardMarkup(
        keyboard=[
            [KeyboardButton(text="Поиск жилья"), KeyboardButton(text="Избранное")],
            [KeyboardButton(text="Топ объявлений"), KeyboardButton(text="Мой профиль")],
            [KeyboardButton(text="Уведомления"), KeyboardButton(text="Сообщения")],
            [KeyboardButton(text="Войти"), KeyboardButton(text="Помощь")],
        ],
        resize_keyboard=True,
    )


def search_filters() -> InlineKeyboardMarkup:
    return InlineKeyboardMarkup(
        inline_keyboard=[
            [
                InlineKeyboardButton(text="Аренда", callback_data="search:ijara"),
                InlineKeyboardButton(text="Продажа", callback_data="search:sotish"),
            ],
            [
                InlineKeyboardButton(text="Квартира", callback_data="type:kvartira"),
                InlineKeyboardButton(text="Дом", callback_data="type:uy"),
            ],
            [InlineKeyboardButton(text="Показать результаты", callback_data="search:run")],
        ]
    )


def listing_actions(listing_id: int, web_url: str) -> InlineKeyboardMarkup:
    return InlineKeyboardMarkup(
        inline_keyboard=[
            [
                InlineKeyboardButton(text="В избранное", callback_data=f"fav:{listing_id}"),
                InlineKeyboardButton(text="На сайте", url=web_url),
            ],
            [InlineKeyboardButton(text="Ещё объявления", callback_data="search:run")],
        ]
    )


def cancel_login() -> InlineKeyboardMarkup:
    return InlineKeyboardMarkup(
        inline_keyboard=[[InlineKeyboardButton(text="Отмена", callback_data="auth:cancel")]]
    )
