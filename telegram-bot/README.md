<div align="center">

# Uya Telegram Bot

*Официальный Telegram-клиент платформы Uya v2.3 — поиск жилья, избранное и профиль через единый Django REST API.*

<br>

![Version](https://img.shields.io/badge/version-2.3.0-2d9d8f?style=for-the-badge)
![Python](https://img.shields.io/badge/Python-3.12+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![aiogram](https://img.shields.io/badge/aiogram-3.x-26A5E4?style=for-the-badge&logo=telegram&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-sessions-DC382D?style=for-the-badge&logo=redis&logoColor=white)

</div>

---

## Содержание

1. [Назначение](#1-назначение)
2. [Возможности](#2-возможности)
3. [Архитектура](#3-архитектура)
4. [Структура каталога](#4-структура-каталога)
5. [Быстрый старт](#5-быстрый-старт)
6. [Переменные окружения](#6-переменные-окружения)
7. [Команды бота](#7-команды-бота)
8. [Docker](#8-docker)
9. [Диагностика](#9-диагностика)

---

## 1. Назначение

Telegram-бот — **четвёртый клиент** экосистемы Uya наряду с веб-сайтом (`frontend/`) и мобильным приложением (`mobile/`). Все клиенты используют один backend: **`/api/v1/`**.

| Параметр | Значение |
|----------|----------|
| Framework | aiogram 3.x (async) |
| Версия платформы | `2.3.0` ([`../VERSION`](../VERSION)) |
| Режим работы | Long polling |
| Сессии JWT | Redis DB `2` или память процесса |

Документация монорепозитория: [`../README.md`](../README.md).

---

## 2. Возможности

| Функция | Описание |
|---------|----------|
| `/start` | Приветствие, статистика активных объявлений |
| Поиск жилья | Фильтры: аренда/продажа, тип жилья, текстовый запрос |
| Топ объявлений | `/featured` — подборка с API |
| Избранное | Toggle через `POST /favorites/toggle/` (требуется вход) |
| `/login` | Вход по email и паролю, сохранение JWT |
| `/profile` | Профиль текущего пользователя |
| `/logout` | Очистка сессии |
| Inline-кнопки | Ссылка на карточку на веб-сайте |

---

## 3. Архитектура

```
Пользователь Telegram
        │
        ▼
┌───────────────────┐
│  aiogram Dispatcher│
│  handlers / FSM   │
└─────────┬─────────┘
          │ aiohttp
          ▼
┌───────────────────┐     ┌─────────────┐
│  UyaApiClient      │────▶│ Django API  │
│  /api/v1/*         │     │ PostgreSQL  │
└─────────┬─────────┘     └─────────────┘
          │
          ▼
┌───────────────────┐
│ session_store     │  Redis или dict
│ telegram_id → JWT │
└───────────────────┘
```

---

## 4. Структура каталога

```
telegram-bot/
├── bot/
│   ├── __main__.py           # Точка входа: python -m bot
│   ├── config.py             # pydantic-settings
│   ├── api_client.py         # REST-клиент Uya
│   ├── keyboards.py          # Reply и Inline клавиатуры
│   ├── states.py             # FSM: AuthStates, SearchStates
│   ├── handlers/
│   │   ├── start.py          # /start, /help
│   │   ├── auth.py           # /login, /profile, /logout
│   │   ├── search.py         # Поиск и фильтры
│   │   ├── listings.py       # /featured
│   │   └── favorites.py      # Избранное, callback fav:
│   ├── services/
│   │   └── session_store.py  # JWT по telegram user id
│   └── utils/
│       └── formatters.py     # HTML-карточки объявлений
├── requirements.txt
├── Dockerfile
├── .env.example
└── README.md
```

---

## 5. Быстрый старт

### Локально (Windows)

```powershell
cd telegram-bot
python -m venv .venv
.\.venv\Scripts\pip install -r requirements.txt
copy .env.example .env
# В .env укажите BOT_TOKEN от @BotFather
.\.venv\Scripts\python -m bot
```

Из корня репозитория: `npm run dev:telegram` (скрипт [`tools/run-telegram.ps1`](../tools/run-telegram.ps1)).

**Требования:** backend доступен на `http://127.0.0.1:8000` (`npm run dev:backend`).

### Демо-вход

| Поле | Значение |
|------|----------|
| Email | `demo@uya.uz` |
| Пароль | `password123` |

---

## 6. Переменные окружения

Файл [`.env.example`](.env.example):

| Переменная | Описание | Пример |
|------------|----------|--------|
| `BOT_TOKEN` | Токен от @BotFather | *(обязательно)* |
| `UYA_API_BASE_URL` | URL Django API | `http://127.0.0.1:8000` |
| `UYA_API_PREFIX` | Префикс API | `/api/v1` |
| `REDIS_URL` | Сессии JWT | `redis://localhost:6379/2` |
| `UYA_WEB_URL` | Ссылка на сайт в карточках | `http://localhost:3000` |
| `LOG_LEVEL` | Уровень логов | `INFO` |

В Docker Compose API доступен как `http://api:8000`.

---

## 7. Команды бота

| Команда / кнопка | Действие |
|------------------|----------|
| `/start` | Главное меню |
| `/help` | Справка |
| `/search` | Поиск с фильтрами |
| `/featured` | Топ объявлений |
| `/login` | Авторизация (FSM: email → пароль) |
| `/logout` | Выход |
| `/profile` | Профиль |
| «Поиск жилья» | То же, что `/search` |
| «Избранное» | Список избранного |
| «Топ объявлений» | То же, что `/featured` |

---

## 8. Docker

Сервис `telegram-bot` в корневом [`docker-compose.yml`](../docker-compose.yml):

```bash
# Создайте telegram-bot/.env с BOT_TOKEN
docker compose up -d telegram-bot
docker compose logs -f telegram-bot
```

| Зависимость | Назначение |
|-------------|------------|
| `api` | REST API |
| `redis` | Хранение JWT-сессий |

---

## 9. Диагностика

| Проблема | Решение |
|----------|---------|
| `Unauthorized` при API | Запустите `npm run dev:backend` |
| Бот не отвечает | Проверьте `BOT_TOKEN` в `.env` |
| Сессия не сохраняется | Проверьте `REDIS_URL` или используйте in-memory |
| Пустой каталог | Выполните `import_seed` на backend |

---

<div align="center">

**Uya Telegram Bot v2.3** — клиент платформы в Telegram.

<br>

[`../README.md`](../README.md) · [`../mobile/README.md`](../mobile/README.md)

<br>

[github.com/NodirOdilov/Uya](https://github.com/NodirOdilov/Uya)

</div>
