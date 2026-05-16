<div align="center">

# Uya

*Платформа поиска жилья без посредников в Узбекистане: веб, мобильное приложение, Telegram-бот и единый REST API.*

<br>

![Version](https://img.shields.io/badge/version-2.3.0-2d9d8f?style=for-the-badge)
![Python](https://img.shields.io/badge/Python-3.12+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![Django](https://img.shields.io/badge/Django-5.1-092E20?style=for-the-badge&logo=django&logoColor=white)
![DRF](https://img.shields.io/badge/DRF-3.15-FF1709?style=for-the-badge)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-7-DC382D?style=for-the-badge&logo=redis&logoColor=white)
![Celery](https://img.shields.io/badge/Celery-5.4-37814A?style=for-the-badge)
![Docker](https://img.shields.io/badge/Docker_Compose-ready-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Vercel](https://img.shields.io/badge/Frontend-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)
![Telegram](https://img.shields.io/badge/Telegram_Bot-aiogram-26A5E4?style=for-the-badge&logo=telegram&logoColor=white)
![Expo](https://img.shields.io/badge/Mobile-Expo_52-000020?style=for-the-badge&logo=expo&logoColor=white)

</div>

---

## Автор

**Nodir Odilov** — [GitHub](https://github.com/NodirOdilov) · [Репозиторий Uya](https://github.com/NodirOdilov/Uya)

---

## Содержание

1. [О проекте](#1-о-проекте)
2. [Ключевые возможности](#2-ключевые-возможности)
3. [Технологический стек](#3-технологический-стек)
4. [Структура репозитория](#4-структура-репозитория)
5. [Архитектура и как это работает](#5-архитектура-и-как-это-работает)
6. [Доменная модель (крупными блоками)](#6-доменная-модель-крупными-блоками)
7. [Сервисы в Docker Compose](#7-сервисы-в-docker-compose)
8. [Быстрый старт (локально)](#8-быстрый-старт-локально)
9. [Основные команды npm и Django](#9-основные-команды-npm-и-django)
10. [Ручной запуск frontend и API](#10-ручной-запуск-frontend-и-api)
11. [Конфигурация и переменные окружения](#11-конфигурация-и-переменные-окружения)
12. [API, очереди и интеграции](#12-api-очереди-и-интеграции)
13. [Мониторинг и эксплуатация](#13-мониторинг-и-эксплуатация)
14. [CI/CD и деплой](#14-cicd-и-деплой)
15. [Seed-данные и dev-инструменты](#15-seed-данные-и-dev-инструменты)
16. [Telegram Bot](#16-telegram-bot)
17. [Mobile App](#17-mobile-app)
18. [Роли компонентов в продакшене](#18-роли-компонентов-в-продакшене)
19. [Лицензия](#19-лицензия)
20. [Поддержка](#20-поддержка)

---

## 1. О проекте

**Uya** (бренд «Maklersiz Uy Topish») — платформа для поиска, публикации и управления объявлениями о недвижимости в Узбекистане **без посредников-маклеров**. Пользователь может искать квартиру или дом на аренду/покупку, размещать своё объявление, сохранять избранное, переписываться с владельцем и управлять профилем.

Платформа рассчитана на:

| Аудитория | Что получает |
|-----------|----------------|
| **Конечные пользователи** | Веб (`frontend/`), мобильное приложение (`mobile/`), Telegram-бот |
| **Языки интерфейса** | Узбекский, русский, английский (`frontend/locales/`) |
| **Владельцы объявлений** | Личный кабинет, публикация, редактирование, модерация |
| **Разработчики** | REST API `v1`, OpenAPI, seed, Docker Compose (5 сервисов) |
| **DevOps** | Vercel (web) + VPS/Docker (API, bot, Redis, PostgreSQL) |

### Что это за тип системы

Это **мультиканальная клиент–серверная платформа** с единым REST API:

| Аспект | Описание |
|--------|----------|
| **Продукт** | B2C-маркетплейс недвижимости: каталог, карточка, подача объявления, профиль |
| **Web** | HTML/CSS/JS (`frontend/`), деплой Vercel |
| **Mobile** | Expo React Native (`mobile/`), iOS и Android |
| **Telegram** | aiogram 3 (`telegram-bot/`), long polling |
| **Backend** | Django 5 + DRF, JWT, PostgreSQL, Celery |
| **Данные** | ~1287 демо-объявлений в seed JSON + БД после `import_seed` |
| **Версия** | `2.3.0` — файл [`VERSION`](VERSION) |

---

## 2. Ключевые возможности

### Для посетителя и арендатора

- Главная страница с **избранными объявлениями** (`/api/v1/listings/featured/`)
- **Поиск и фильтры**: тип сделки (ijara/sotish), тип жилья, цена, комнаты, регион/туман, удобства
- **Карта** с маркерами (`/api/v1/listings/map-markers/`)
- Детальная карточка объявления с галереей, контактами, счётчиком просмотров
- Трёхъязычный интерфейс (i18n JSON)

### Для зарегистрированного пользователя

- Регистрация / вход по **email + пароль** (JWT access/refresh)
- Профиль: имя, email, город, био, смена пароля (телефон отображается шаблоном `+998 XX XXX XX XX`)
- **Мои объявления** (`/api/v1/listings/mine/`), создание и редактирование
- **Избранное** (API переключения)
- **Сообщения** между пользователями (чат по объявлению)
- **Уведомления** (в т.ч. фоновая доставка через Celery)

### Для администратора

- Django Admin: пользователи, объявления, регионы, модерация статусов
- Роли: `user`, `moderator`, `admin`

### Telegram Bot

- Поиск, топ объявлений, избранное, вход по JWT
- Inline-кнопки со ссылкой на веб-карточку
- Подробнее: [`telegram-bot/README.md`](telegram-bot/README.md)

### Mobile App

- Вкладки: главная, поиск, избранное, профиль
- Детальная карточка объявления, JWT-авторизация
- Подробнее: [`mobile/README.md`](mobile/README.md)

### Технические возможности

- OpenAPI 3 схема: `/api/schema/`, Swagger UI: `/api/docs/`
- Health-check: `/api/v1/health/` (версия, статус БД)
- CORS, пагинация, фильтрация `django-filter`
- Импорт демо-каталога: `python manage.py import_seed`
- Резервная загрузка из статического JSON при недоступности API (`UYA_USE_API=false`)

---

## 3. Технологический стек

### Backend

| Компонент | Технология |
|-----------|------------|
| Runtime | Python 3.12+ |
| Framework | Django 5.1 |
| API | Django REST Framework 3.15 |
| Auth | djangorestframework-simplejwt |
| DB | PostgreSQL 16 (prod/dev Docker), SQLite (локально без `DATABASE_URL`) |
| Cache / broker | Redis 7 |
| Tasks | Celery 5 |
| Docs | drf-spectacular (OpenAPI) |
| Media | Pillow, `ImageField` |
| Phone | django-phonenumber-field |
| Server | Gunicorn + WhiteNoise |

### Frontend

| Компонент | Технология |
|-----------|------------|
| UI | HTML5, CSS3 (custom design system) |
| Logic | Vanilla JavaScript (ES5-compatible modules) |
| i18n | JSON locales (`frontend/locales/`) |
| API client | `api-config.js`, `api.js`, `uya-platform.js` |
| Phone UX | libphonenumber-js (esbuild bundle) |
| Deploy | Vercel (static `frontend/`) |

### Telegram Bot

| Компонент | Технология |
|-----------|------------|
| Framework | aiogram 3.x |
| HTTP | aiohttp → Django API |
| Сессии | Redis DB `2` или in-memory |

### Mobile

| Компонент | Технология |
|-----------|------------|
| Framework | Expo SDK 52, React Native 0.76 |
| Язык | TypeScript |
| Навигация | expo-router |
| Auth | AsyncStorage + JWT |

### Инфраструктура

| Компонент | Технология |
|-----------|------------|
| Containers | Docker Compose: `db`, `redis`, `api`, `celery`, `telegram-bot` |
| Dev server | `serve`, `runserver`, `python -m bot`, `expo start` |
| Tooling | Node.js (seed, phone bundle, audit) |

---

## 4. Структура репозитория

```
Uya/                              # Корень монорепозитория v2.3
├── VERSION                       # 2.3.0 — версия платформы (читается backend)
├── README.md                     # Этот документ
├── package.json                  # npm-скрипты dev/tooling
├── vercel.json                   # Деплой frontend/
├── docker-compose.yml            # db, redis, api, celery, telegram-bot
├── CODE_OF_CONDUCT.md
├── CONTRIBUTING.md
├── SECURITY.md
├── LICENSE
│
├── frontend/                     # Статическое веб-приложение
│   ├── index.html                # Главная
│   ├── search.html               # Поиск / каталог
│   ├── listing.html              # Карточка объявления
│   ├── submit.html               # Подача объявления
│   ├── profile.html              # Личный кабинет
│   ├── auth.html                 # Вход / регистрация
│   ├── terms.html, privacy.html, cookies.html
│   ├── assets/
│   │   ├── css/style.css
│   │   └── js/                   # main, api, i18n, search-page, …
│   ├── locales/                  # uz.json, ru.json, en.json
│   └── data/                     # seed-listings.json, seed-users.json
│
├── backend/                      # Django REST API
│   ├── manage.py
│   ├── requirements.txt
│   ├── Dockerfile
│   ├── .env.example
│   ├── config/                   # settings, urls, celery, wsgi
│   └── apps/
│       ├── accounts/             # User, JWT, профиль
│       ├── geo/                  # Region, District
│       ├── listings/             # Listing, images, CRUD
│       ├── favorites/
│       ├── notifications/
│       ├── messaging/
│       └── core/                 # health, stats, permissions
│
├── telegram-bot/                 # Telegram Bot (aiogram 3)
│   ├── bot/                      # handlers, API client, FSM
│   ├── requirements.txt
│   └── Dockerfile
│
├── mobile/                       # Expo React Native (iOS / Android)
│   ├── app/                      # Expo Router screens
│   └── src/                      # api, components, hooks
│
└── tools/                        # Dev-скрипты (не в production)
    ├── run-backend.ps1
    ├── run-telegram.ps1
    ├── seed/
    ├── phone/
    └── audit-hardcoded.mjs
```

> **Принцип v2.3:** в корне нет разрозненных `css/`, `js/`, `data/` — всё собрано в `frontend/` и `tools/`.

---

## 5. Архитектура и как это работает

```
┌─────────────────────────────────────────────────────────────────┐
│                         Браузер пользователя                     │
│  index · search · listing · submit · profile · auth             │
└────────────────────────────┬────────────────────────────────────┘
                             │ HTTPS
         ┌───────────────────┴───────────────────┐
         ▼                                       ▼
┌─────────────────┐     ┌──────────────┐     ┌─────────────────────────┐
│  Vercel CDN      │     │ Mobile App   │     │  Django API (Gunicorn)   │
│  frontend/       │     │ Expo RN      │     │  /api/v1/*               │
│  static HTML/JS  │────▶│              │────▶│  PostgreSQL · Redis      │
└────────┬────────┘     └──────────────┘     │  Celery worker           │
         │                                    └────────────▲────────────┘
         │              ┌──────────────┐                  │
         └─────────────▶│ Telegram Bot │──────────────────┘
                        │  aiogram 3   │
                        └──────────────┘
```

### Поток данных (режим API по умолчанию)

1. `api-config.js` задаёт `UYA_API_BASE` и `useApi: true`.
2. `api.js` выполняет запросы с заголовком `Authorization: Bearer <access>`.
3. `uya-platform.js` нормализует ответы API в формат, ожидаемый клиентским интерфейсом (`main.js`).
4. При ошибке сети или `UYA_USE_API=false` каталог подгружается из `frontend/data/seed-listings.json`.

### Аутентификация

| Шаг | Действие |
|-----|----------|
| 1 | `POST /api/v1/auth/login/` → `access` + `refresh` |
| 2 | Токены в `localStorage` (`uya_access_token`, `uya_refresh_token`) |
| 3 | `POST /api/v1/auth/refresh/` при истечении access |
| 4 | Защищённые эндпоинты — только с валидным JWT |

---

## 6. Доменная модель (крупными блоками)

```
┌──────────────┐       ┌──────────────┐       ┌─────────────────┐
│    User      │──────▶│   Listing    │◀──────│  ListingImage   │
│  email, role │  1:N  │ price, geo   │  1:N  │  image files    │
└──────┬───────┘       └──────┬───────┘       └─────────────────┘
       │                      │
       │                      │ N:1
       │               ┌──────┴───────┐
       │               │ Region       │
       │               │ District     │
       │               └──────────────┘
       │
       ├── Favorite (user ↔ listing)
       ├── Notification
       └── MessageThread / Message (чат)
```

### Статусы объявления

| Статус | Значение |
|--------|----------|
| `active` | Опубликовано, видно в каталоге |
| `review` | На модерации |
| `expired` | Срок истёк |
| `rejected` | Отклонено модератором |

### Типы сделки и жилья

- **Purpose:** `ijara` (аренда), `sotish` (продажа)
- **Property:** `kvartira`, `uy`, `studiya`, `xona`
- **Currency:** `UZS`, `USD` (курс в настройках `USD_TO_UZS_RATE`)

---

## 7. Сервисы в Docker Compose

| Сервис | Образ / build | Порт | Назначение |
|--------|---------------|------|------------|
| `db` | `postgres:16-alpine` | 5432 | Основная БД `uya_db` |
| `redis` | `redis:7-alpine` | 6379 | Кэш и брокер Celery |
| `api` | `backend/Dockerfile` | 8000 | Django + DRF, миграции при старте |
| `celery` | `backend/Dockerfile` | — | Фоновые задачи (уведомления) |
| `telegram-bot` | `telegram-bot/Dockerfile` | — | Telegram-клиент (polling) |

**Volumes:**

- `uya_pgdata` — данные PostgreSQL
- `uya_redis` — persistence Redis
- `uya_media` — загруженные изображения
- `./frontend/data` → `/app/seed_data` (read-only) для `import_seed`

```bash
docker compose up -d
docker compose exec api python manage.py load_geo
docker compose exec api python manage.py setup_demo
docker compose exec api python manage.py import_seed
```

---

## 8. Быстрый старт (локально)

### Вариант A — Docker (рекомендуется для полного стека)

```bash
git clone https://github.com/NodirOdilov/Uya.git
cd Uya
docker compose up -d
docker compose exec api python manage.py load_geo
docker compose exec api python manage.py setup_demo
docker compose exec api python manage.py import_seed
```

- API: http://127.0.0.1:8000/api/docs/
- Frontend (отдельно): `npm run dev:frontend` → http://localhost:3000

### Вариант B — Backend без Docker (Windows)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\pip install -r requirements.txt
copy .env.example .env
.\.venv\Scripts\python manage.py migrate
.\.venv\Scripts\python manage.py load_geo
.\.venv\Scripts\python manage.py setup_demo
.\.venv\Scripts\python manage.py import_seed
.\.venv\Scripts\python manage.py runserver
```

Или из корня: `npm run dev:backend`

### Вариант C — Telegram Bot

```powershell
cd telegram-bot
copy .env.example .env
# BOT_TOKEN от @BotFather
npm run dev:telegram
```

### Вариант D — Mobile App

```bash
cd mobile
npm install
copy .env.example .env
npm run dev:mobile
```

### Демо-аккаунт

| Поле | Значение |
|------|----------|
| Email | `demo@uya.uz` |
| Пароль | `password123` |

---

## 9. Основные команды npm и Django

### npm (корень репозитория)

| Команда | Описание |
|---------|----------|
| `npm run dev:frontend` | Статический сервер `frontend/` (порт зависит от `serve`) |
| `npm run dev:backend` | PowerShell-скрипт `tools/run-backend.ps1` |
| `npm run dev:telegram` | Telegram Bot (нужен `BOT_TOKEN` в `telegram-bot/.env`) |
| `npm run dev:mobile` | Expo mobile app |
| `npm run seed:generate` | Пересоздать `frontend/data/seed-*.json` |
| `npm run build:phone-bundle` | Собрать `phone-as-you-type.bundle.js` |
| `npm run extract:countries` | Извлечь ISO-коды из `main.js` |
| `npm run build:phone-country-locales` | Сгенерировать phone_country для i18n |

### Django management

| Команда | Описание |
|---------|----------|
| `python manage.py migrate` | Применить миграции |
| `python manage.py load_geo` | Загрузить регионы и районы |
| `python manage.py setup_demo` | Создать demo@uya.uz |
| `python manage.py import_seed` | Импорт JSON → PostgreSQL |
| `python manage.py createsuperuser` | Админ Django |
| `python manage.py check` | Проверка конфигурации |

---

## 10. Ручной запуск frontend и API

### Frontend

```bash
npm install
npm run dev:frontend
```

Откройте URL из вывода `serve` (обычно **http://localhost:3000**).

> Не открывайте `index.html` через `file://` без API — `api-config.js` переключится на `http://127.0.0.1:8000`, но CORS и seed-пути требуют HTTP-сервера.

### Переключение режимов

```html
<!-- Отключить API, только seed JSON + localStorage -->
<script>window.UYA_USE_API = false;</script>
<script src="assets/js/api-config.js"></script>
```

```html
<!-- Указать внешний API (production) -->
<script>window.UYA_API_BASE = 'https://api.uya.uz';</script>
<script src="assets/js/api-config.js"></script>
```

### Backend (production-подобный)

```bash
cd backend
export DJANGO_SETTINGS_MODULE=config.settings.production
gunicorn config.wsgi:application --bind 0.0.0.0:8000
```

### Telegram Bot

```powershell
cd telegram-bot
copy .env.example .env
.\.venv\Scripts\python -m bot
```

Документация: [`telegram-bot/README.md`](telegram-bot/README.md)

### Mobile App

```bash
cd mobile
npm install
npm start
```

Документация: [`mobile/README.md`](mobile/README.md)

---

## 11. Конфигурация и переменные окружения

Файл-образец: [`backend/.env.example`](backend/.env.example)

| Переменная | Назначение | Пример |
|------------|------------|--------|
| `DEBUG` | Режим отладки | `True` / `False` |
| `SECRET_KEY` | Django secret | длинная случайная строка |
| `ALLOWED_HOSTS` | Разрешённые хосты | `localhost,api.uya.uz` |
| `DATABASE_URL` | PostgreSQL DSN | `postgres://uya:uya_secret@localhost:5432/uya_db` |
| `REDIS_URL` | Redis | `redis://localhost:6379/0` |
| `CELERY_BROKER_URL` | Брокер Celery | `redis://localhost:6379/1` |
| `CORS_ALLOWED_ORIGINS` | CORS для frontend | `http://localhost:3000` |
| `JWT_ACCESS_MINUTES` | TTL access-токена | `60` |
| `JWT_REFRESH_DAYS` | TTL refresh | `7` |
| `SEED_LISTINGS_PATH` | Путь к seed | `../frontend/data/seed-listings.json` |
| `SEED_USERS_PATH` | Путь к users seed | `../frontend/data/seed-users.json` |

Версия платформы читается автоматически из **`VERSION`** в корне репозитория (`UYA_PLATFORM_VERSION` в Django).

### Telegram Bot ([`telegram-bot/.env.example`](telegram-bot/.env.example))

| Переменная | Назначение |
|------------|------------|
| `BOT_TOKEN` | Токен @BotFather |
| `UYA_API_BASE_URL` | URL Django API |
| `REDIS_URL` | JWT-сессии (DB `2`) |
| `UYA_WEB_URL` | Ссылки в карточках |

### Mobile ([`mobile/.env.example`](mobile/.env.example))

| Переменная | Назначение |
|------------|------------|
| `EXPO_PUBLIC_API_BASE_URL` | URL API |
| `EXPO_PUBLIC_API_PREFIX` | `/api/v1` |

---

## 12. API, очереди и интеграции

**Базовый префикс:** `/api/v1/`

### Публичные эндпоинты

| Метод | Путь | Описание |
|-------|------|----------|
| GET | `/health/` | Статус сервиса и БД, версия `2.3.0` |
| GET | `/stats/` | Счётчик активных объявлений, курс USD |
| GET | `/listings/` | Каталог (фильтры, пагинация) |
| GET | `/listings/{id}/` | Детали объявления |
| GET | `/listings/featured/` | Топ для главной |
| GET | `/listings/map-markers/` | Координаты для карты |
| GET | `/geo/regions/` | Регионы и туманы |
| POST | `/auth/register/` | Регистрация |
| POST | `/auth/login/` | Вход, выдача JWT |

### Защищённые (JWT)

| Метод | Путь | Описание |
|-------|------|----------|
| GET/PATCH | `/auth/profile/` | Профиль |
| POST | `/auth/change-password/` | Смена пароля |
| GET | `/listings/mine/` | Мои объявления |
| POST/PATCH/DELETE | `/listings/` | CRUD своих объявлений |
| POST | `/listings/{id}/publish/` | Отправка на модерацию |
| POST | `/favorites/toggle/` | Избранное |
| GET | `/notifications/` | Уведомления |
| GET/POST | `/messages/` | Переписка |

**Документация:** http://127.0.0.1:8000/api/docs/

### Celery

- Worker: сервис `celery` в `docker-compose.yml`
- Задачи: `apps.notifications.tasks` (асинхронные уведомления)
- Broker: Redis DB `1`

### Клиенты API

| Клиент | Каталог | Аутентификация |
|--------|---------|----------------|
| Web | `frontend/assets/js/api.js` | localStorage JWT |
| Mobile | `mobile/src/api/client.ts` | AsyncStorage JWT |
| Telegram | `telegram-bot/bot/api_client.py` | Redis / memory JWT |

---

## 13. Мониторинг и эксплуатация

| Проверка | URL / команда |
|----------|----------------|
| Health | `GET /api/v1/health/` |
| Django check | `python manage.py check` |
| Admin | `/admin/` |
| Логи API | `docker compose logs -f api` |
| Логи Celery | `docker compose logs -f celery` |
| Логи Telegram | `docker compose logs -f telegram-bot` |

### Ответ health (пример)

```json
{
  "status": "ok",
  "service": "uya-api",
  "version": "2.3.0",
  "database": "up"
}
```

### Рекомендации для production

- `DEBUG=False`, сильный `SECRET_KEY`
- PostgreSQL с бэкапами, не SQLite
- Reverse proxy (Nginx) + TLS
- Отдельный домен API и статики
- S3-совместимое хранилище для `MEDIA` (при масштабировании)
- Rate limiting на auth-эндпоинтах

---

## 14. CI/CD и деплой

### Frontend → Vercel

| Параметр | Значение |
|----------|----------|
| Корневая директория | репозиторий |
| Каталог сборки | `frontend` |
| Команда сборки | *(не требуется — статика)* |
| Config | [`vercel.json`](vercel.json) |

Кэширование: `/assets/css`, `/assets/js`, `/locales`, `/data`.

### Backend → VPS / Docker

1. Собрать образ из `backend/Dockerfile`
2. Поднять `db`, `redis`, `api`, `celery`, при необходимости `telegram-bot`
3. Выполнить миграции и `import_seed`
4. Настроить `CORS_ALLOWED_ORIGINS` (Vercel, Expo, mobile LAN)
5. Опубликовать `mobile/` через EAS / магазины приложений

### CI (рекомендуемый pipeline)

> В репозитории пока нет `.github/workflows` — ниже эталон для добавления:

```yaml
# .github/workflows/ci.yml (шаблон)
- checkout
- setup Python 3.12 → pip install -r backend/requirements.txt
- run: python manage.py check
- setup Node → npm ci
- optional: npm run seed:generate --dry-run
```

---

## 15. Seed-данные и dev-инструменты

### Файлы данных

| Файл | Содержимое |
|------|------------|
| `frontend/data/seed-listings.json` | ~1287 объявлений |
| `frontend/data/seed-users.json` | Демо-продавцы |

### Генерация

```bash
npm run seed:generate
```

Скрипт: [`tools/seed/generate-seed-data.mjs`](tools/seed/generate-seed-data.mjs) — пишет в `frontend/data/`.

### Импорт в БД

```bash
python manage.py import_seed
```

### Phone / i18n tooling

```bash
npm run extract:countries
npm run build:phone-country-locales
npm run build:phone-bundle
```

### Аудит хардкода (i18n)

```bash
node tools/audit-hardcoded.mjs
```

---

## 16. Telegram Bot

Полная документация: **[`telegram-bot/README.md`](telegram-bot/README.md)**

| Команда | Описание |
|---------|----------|
| `npm run dev:telegram` | Запуск бота (Windows) |
| `docker compose up telegram-bot` | Запуск в Docker |

Ключевые возможности: `/start`, поиск, `/featured`, избранное, `/login`, `/profile`.

---

## 17. Mobile App

Полная документация: **[`mobile/README.md`](mobile/README.md)**

| Команда | Описание |
|---------|----------|
| `npm run dev:mobile` | Expo dev server |
| `cd mobile && npm run android` | Сборка под Android |

Экраны: главная, поиск, избранное, профиль, карточка объявления, вход.

---

## 18. Роли компонентов в продакшене

| Компонент | Роль |
|-----------|------|
| **Vercel / CDN** | Раздача веб-приложения (`frontend/`) |
| **Expo / Store** | iOS App Store, Google Play (`mobile/`) |
| **Telegram** | Бот @BotFather, сервис `telegram-bot` |
| **Nginx** | TLS, proxy к Gunicorn |
| **Gunicorn** | WSGI Django API |
| **PostgreSQL** | Транзакционные данные |
| **Redis** | Celery (DB `1`), сессии бота (DB `2`) |
| **Celery worker** | Фоновые уведомления |
| **Django Admin** | Модерация |
| **Object storage** | Медиа (при масштабировании) |

---

## 19. Лицензия

Проект распространяется по лицензии **MIT**. Полный текст: [`LICENSE`](LICENSE).

| Документ | Назначение |
|----------|------------|
| [LICENSE](LICENSE) | MIT License, copyright Nodir Odilov |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Руководство для контрибьюторов |
| [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) | Кодекс поведения участников |
| [SECURITY.md](SECURITY.md) | Политика безопасности и отчёты об уязвимостях |

---

## 20. Поддержка

| Канал | Ссылка |
|-------|--------|
| Issues | [GitHub Issues](https://github.com/NodirOdilov/Uya/issues) |
| Безопасность | [SECURITY.md](SECURITY.md) |
| Вклад в проект | [CONTRIBUTING.md](CONTRIBUTING.md) |
| Backend | [`backend/README.md`](backend/README.md) |
| Telegram Bot | [`telegram-bot/README.md`](telegram-bot/README.md) |
| Mobile | [`mobile/README.md`](mobile/README.md) |
| API Swagger | `/api/docs/` |
| Версия | [`VERSION`](VERSION) → `2.3.0` |

---

<div align="center">

**Uya Platform v2.3** — *Без посредников. Быстро. Надёжно.*

<br>

Сделано с вниманием к деталям · 2025–2026

</div>
