"""FSM-состояния."""
from aiogram.fsm.state import State, StatesGroup


class AuthStates(StatesGroup):
    waiting_email = State()
    waiting_password = State()


class SearchStates(StatesGroup):
    waiting_query = State()
