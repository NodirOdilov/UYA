# Uya Platform v3.0 — архитектура enterprise-уровня

## Обзор

Uya Platform v3.0 — мультиканальная система недвижимости без посредников (Узбекистан).

| Компонент | Каталог | Назначение |
|-----------|---------|------------|
| REST API | `backend/` | Django 5 + DRF, JWT, PostgreSQL, Celery |
| Веб | `frontend/` | Статическое SPA-подобное приложение |
| Telegram | `telegram-bot/` | aiogram 3, long polling |
| Mobile | `mobile/` | Expo 52, React Native |
| Инфраструктура | `docker-compose.yml`, `infrastructure/` | Контейнеры |

## Модули backend (Django apps)

| App | Путь API | Описание |
|-----|----------|----------|
| core | `/health/`, `/stats/` | Служебные эндпоинты, middleware |
| accounts | `/auth/` | Пользователи, JWT |
| geo | `/geo/` | Регионы и туманы |
| listings | `/listings/` | Объявления |
| favorites | `/favorites/` | Избранное |
| notifications | `/notifications/` | Уведомления |
| messaging | `/messages/` | Чаты |
| reviews | `/reviews/` | Отзывы на объявления и владельцев |
| analytics | `/analytics/` | События, дашборд, дневные метрики |
| subscriptions | `/subscriptions/` | Сохранённые поиски и алерты |
| reports | `/reports/` | Жалобы пользователей |
| audit | `/audit/` | Журнал действий (админ) |
| payments | `/payments/` | Тарифы и транзакции (Payme/Click — заготовка) |

## Фоновые задачи (Celery Beat)

- `analytics.compute_daily_metrics` — ежедневно в 01:00
- `subscriptions.process_saved_search_alerts` — каждые 6 часов
- `notifications` — уведомления при смене статуса объявления

## Docker Compose (7 сервисов)

`db`, `redis`, `api`, `celery`, `celery-beat`, `telegram-bot`

## Запуск v3

```bash
docker compose up -d
docker compose exec api python manage.py migrate
docker compose exec api python manage.py load_geo
docker compose exec api python manage.py setup_demo
docker compose exec api python manage.py seed_payment_plans
docker compose exec api python manage.py import_seed
```

## Версия

Файл `VERSION` в корне репозитория: **3.0.0**
