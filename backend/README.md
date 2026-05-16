<div align="center">

# Uya Backend API

*Серверная часть платформы Uya v2.3 — Django REST Framework, JWT, PostgreSQL, Celery и OpenAPI.*

<br>

![Version](https://img.shields.io/badge/version-2.3.0-2d9d8f?style=for-the-badge)
![Django](https://img.shields.io/badge/Django-5.1-092E20?style=for-the-badge&logo=django&logoColor=white)
![DRF](https://img.shields.io/badge/DRF-3.15-FF1709?style=for-the-badge)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-SimpleJWT-000000?style=for-the-badge)

</div>

---

## Содержание

1. [Назначение](#1-назначение)
2. [Модули приложений](#2-модули-приложений)
3. [Структура каталога](#3-структура-каталога)
4. [Быстрый старт](#4-быстрый-старт)
5. [Management-команды](#5-management-команды)
6. [Конфигурация](#6-конфигурация)
7. [REST API](#7-rest-api)
8. [Аутентификация](#8-аутентификация)
9. [Модели и домен](#9-модели-и-домен)
10. [Celery и фоновые задачи](#10-celery-и-фоновые-задачи)
11. [Docker](#11-docker)
12. [Документация и диагностика](#12-документация-и-диагностика)

---

## 1. Назначение

Backend обеспечивает бизнес-логику платформы **Uya**: учётные записи, каталог объявлений, геоданные Узбекистана, избранное, уведомления и переписку между пользователями.

| Параметр | Значение |
|----------|----------|
| Версия API | `2.3.0` (файл [`../VERSION`](../VERSION)) |
| Префикс маршрутов | `/api/v1/` |
| Формат обмена | JSON |
| Документация | OpenAPI 3 + Swagger UI |

Корневая документация: [`../README.md`](../README.md).

### Клиенты API

| Клиент | Каталог | JWT |
|--------|---------|-----|
| Web | `../frontend/assets/js/api.js` | localStorage |
| Mobile | `../mobile/src/api/client.ts` | AsyncStorage |
| Telegram | `../telegram-bot/bot/api_client.py` | Redis / memory |

---

## 2. Модули приложений

| Приложение | Пакет | Ответственность |
|------------|-------|-----------------|
| **core** | `apps.core` | Health-check, публичная статистика, общие permissions и пагинация |
| **accounts** | `apps.accounts` | Пользователь, регистрация, JWT, профиль, смена пароля |
| **geo** | `apps.geo` | Регионы и районы Узбекистана, справочник для фильтров |
| **listings** | `apps.listings` | Объявления, изображения, фильтрация, featured, карта |
| **favorites** | `apps.favorites` | Избранные объявления пользователя |
| **notifications** | `apps.notifications` | Системные уведомления, задачи Celery |
| **messaging** | `apps.messaging` | Диалоги и сообщения по объявлениям |

---

## 3. Структура каталога

```
backend/
├── manage.py
├── requirements.txt
├── Dockerfile
├── .env.example              # Шаблон переменных окружения
├── config/
│   ├── settings/
│   │   ├── base.py           # Общие настройки
│   │   ├── development.py    # Локальная разработка
│   │   └── production.py     # Продакшен
│   ├── urls.py               # admin, api/v1, schema, docs
│   ├── celery.py
│   ├── wsgi.py
│   └── asgi.py
└── apps/
    ├── accounts/
    ├── geo/
    ├── listings/
    ├── favorites/
    ├── notifications/
    ├── messaging/
    └── core/
```

---

## 4. Быстрый старт

### Локально (Windows / PowerShell)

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

Из корня репозитория: `npm run dev:backend` (скрипт `tools/run-backend.ps1`).

### Демо-учётная запись

| Поле | Значение |
|------|----------|
| Email | `demo@uya.uz` |
| Пароль | `password123` |

### Проверка после запуска

| Ресурс | URL |
|--------|-----|
| Swagger UI | http://127.0.0.1:8000/api/docs/ |
| Health | http://127.0.0.1:8000/api/v1/health/ |
| Django Admin | http://127.0.0.1:8000/admin/ |

---

## 5. Management-команды

| Команда | Назначение |
|---------|------------|
| `python manage.py migrate` | Применение миграций схемы БД |
| `python manage.py load_geo` | Загрузка регионов и районов Узбекистана |
| `python manage.py setup_demo` | Создание демо-пользователя `demo@uya.uz` |
| `python manage.py import_seed` | Импорт каталога из JSON в PostgreSQL |
| `python manage.py createsuperuser` | Учётная запись администратора |
| `python manage.py check` | Валидация настроек Django |

### Seed-файлы (по умолчанию)

| Файл | Путь относительно репозитория |
|------|-------------------------------|
| Объявления | `frontend/data/seed-listings.json` |
| Пользователи | `frontend/data/seed-users.json` |

Переопределение: переменные `SEED_LISTINGS_PATH` и `SEED_USERS_PATH` в `.env`.

---

## 6. Конфигурация

Скопируйте [`.env.example`](.env.example) в `.env`.

| Переменная | Описание |
|------------|----------|
| `DEBUG` | Режим отладки |
| `SECRET_KEY` | Секретный ключ Django (обязателен в production) |
| `ALLOWED_HOSTS` | Список разрешённых хостов |
| `DATABASE_URL` | DSN PostgreSQL; при отсутствии — SQLite для dev |
| `REDIS_URL` | Подключение к Redis |
| `CELERY_BROKER_URL` | Брокер задач Celery |
| `CORS_ALLOWED_ORIGINS` | Origins фронтенда для CORS |
| `JWT_ACCESS_MINUTES` | Время жизни access-токена |
| `JWT_REFRESH_DAYS` | Время жизни refresh-токена |
| `SEED_LISTINGS_PATH` | Путь к JSON объявлений |
| `SEED_USERS_PATH` | Путь к JSON пользователей |

Версия платформы (`UYA_PLATFORM_VERSION`) считывается из [`../VERSION`](../VERSION) автоматически в `config/settings/base.py`.

### Профили настроек

| Модуль | Назначение |
|--------|------------|
| `config.settings.development` | Локальная разработка, расширенный DEBUG |
| `config.settings.production` | Продакшен: безопасность, Gunicorn, строгий CORS |

Переменная окружения: `DJANGO_SETTINGS_MODULE=config.settings.development`.

---

## 7. REST API

**Базовый URL:** `http://<host>:8000/api/v1/`

### Служебные

| Метод | Путь | Доступ | Описание |
|-------|------|--------|----------|
| GET | `/health/` | Публичный | Статус API и БД, версия |
| GET | `/stats/` | Публичный | Активные объявления, курс USD |

### Аутентификация (`/auth/`)

| Метод | Путь | Доступ | Описание |
|-------|------|--------|----------|
| POST | `/register/` | Публичный | Регистрация |
| POST | `/login/` | Публичный | Выдача JWT |
| POST | `/refresh/` | Публичный | Обновление access |
| GET, PATCH | `/profile/` | JWT | Профиль текущего пользователя |
| POST | `/change-password/` | JWT | Смена пароля |
| GET | `/users/<id>/` | Публичный | Публичные данные пользователя |

### Объявления (`/listings/`)

| Метод | Путь | Доступ | Описание |
|-------|------|--------|----------|
| GET | `/` | Публичный | Каталог с фильтрами |
| GET | `/<id>/` | Публичный | Детальная карточка |
| GET | `/featured/` | Публичный | Подборка для главной |
| GET | `/map-markers/` | Публичный | Координаты для карты |
| GET | `/mine/` | JWT | Объявления текущего пользователя |
| POST | `/` | JWT | Создание объявления |
| PATCH, DELETE | `/<id>/` | JWT (владелец) | Изменение / удаление |
| POST | `/<id>/publish/` | JWT (владелец) | Отправка на модерацию |

### Прочие

| Префикс | Описание |
|---------|----------|
| `/geo/` | Регионы и районы |
| `/favorites/` | Избранное (переключение) |
| `/notifications/` | Уведомления пользователя |
| `/messages/` | Диалоги и сообщения |

Полная схема: **Swagger** — `/api/docs/`, raw schema — `/api/schema/`.

---

## 8. Аутентификация

Используется **JWT** (библиотека `djangorestframework-simplejwt`).

| Токен | Хранение на клиенте | Назначение |
|-------|---------------------|------------|
| Access | `localStorage`: `uya_access_token` | Заголовок `Authorization: Bearer …` |
| Refresh | `localStorage`: `uya_refresh_token` | Обновление access без повторного входа |

Роли пользователя в модели: `user`, `moderator`, `admin`.

---

## 9. Модели и домен

### Пользователь (`accounts.User`)

- Идентификация по **email**
- Поля: имя, фамилия, телефон (E.164, в API отдаётся маской `+998 XX XXX XX XX`), город, био, аватар, роль
- Поле `external_id` — связь с seed при импорте

### Объявление (`listings.Listing`)

| Группа полей | Примеры |
|--------------|---------|
| Сделка | `purpose`: аренда / продажа |
| Объект | `property_type`: квартира, дом, студия, комната |
| Цена | `price`, `currency` (UZS / USD) |
| Локация | регион, район, адрес, метро, координаты |
| Состояние | ремонт, мебель, аудитория арендаторов |
| Статус | `active`, `review`, `expired`, `rejected` |

Связанные сущности: `ListingImage`, избранное, уведомления, треды сообщений.

---

## 10. Celery и фоновые задачи

| Компонент | Значение |
|-----------|----------|
| Приложение Celery | `config.celery` |
| Broker | Redis (`CELERY_BROKER_URL`) |
| Worker | сервис `celery` в `docker-compose.yml` |
| Задачи | `apps.notifications.tasks` |

Запуск worker вручную:

```bash
celery -A config worker -l info
```

---

## 11. Docker

Backend входит в корневой [`docker-compose.yml`](../docker-compose.yml):

| Сервис | Роль |
|--------|------|
| `api` | HTTP API на порту 8000 |
| `celery` | Фоновый worker |
| `db` | PostgreSQL 16 |
| `redis` | Брокер Celery (DB `1`), сессии Telegram-бота (DB `2`) |
| `telegram-bot` | Клиент Telegram (см. [`../telegram-bot/README.md`](../telegram-bot/README.md)) |

Seed монтируется read-only: `./frontend/data` → `/app/seed_data`.

```bash
docker compose up -d
docker compose exec api python manage.py import_seed
```

Production-образ собирается из [`Dockerfile`](Dockerfile); процесс — Gunicorn + WhiteNoise.

---

## 12. Документация и диагностика

### Health-check

```http
GET /api/v1/health/
```

```json
{
  "status": "ok",
  "service": "uya-api",
  "version": "2.3.0",
  "database": "up"
}
```

### Рекомендуемые проверки перед релизом

```bash
python manage.py check --deploy
python manage.py migrate --plan
```

### Production

- `DEBUG=False`
- Уникальный `SECRET_KEY`
- PostgreSQL с резервным копированием
- Ограничение `ALLOWED_HOSTS` и строгий `CORS_ALLOWED_ORIGINS`
- Reverse proxy (Nginx) и TLS перед Gunicorn

---

<div align="center">

**Uya Backend API v2.3** — серверная часть платформы недвижимости без посредников.

<br>

Документация: [`../README.md`](../README.md) · [`../telegram-bot/README.md`](../telegram-bot/README.md) · [`../mobile/README.md`](../mobile/README.md)

<br>

[github.com/NodirOdilov/Uya](https://github.com/NodirOdilov/Uya)

</div>
