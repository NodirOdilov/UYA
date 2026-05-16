# Uya Platform API v3 — модули backend

## Сервисный слой (business logic)

| Модуль | Путь | Назначение |
|--------|------|------------|
| listings | `apps/listings/services/` | Создание, просмотры, похожие, архив |
| accounts | `apps/accounts/services/` | Регистрация, деактивация, dashboard |
| moderation | `apps/moderation/services.py` | Очередь, approve/reject |
| notifications | `apps/notifications/services.py` | Создание уведомлений |
| messaging | `apps/messaging/services.py` | Отправка сообщений, read |
| analytics | `apps/analytics/services.py` | События, дневные метрики |
| payments | `apps/payments/services.py` | Транзакции, тарифы, boost |
| preferences | `apps/preferences/services.py` | Настройки пользователя |
| audit | `apps/audit/services.py` | Журнал действий |

## Новые эндпоинты (дополнение к v1)

### Объявления
- `GET /listings/{id}/similar/` — похожие
- `POST /listings/{id}/archive/` — снять с публикации
- `GET /listings/owner_stats/` — статистика владельца

### Аккаунт
- `GET /auth/dashboard/` — сводка ЛК
- `POST /auth/deactivate/` — деактивация

### Сообщения
- `POST /messages/{id}/read/` — прочитать диалог
- `GET /messages/unread_count/` — счётчик непрочитанных

### Модерация (moderator/admin)
- `GET /moderation/queue/`
- `POST /moderation/queue/assign/`
- `POST /moderation/queue/{id}/approve/`
- `POST /moderation/queue/{id}/reject/`

### Настройки
- `GET/PATCH /preferences/me/`

## Management commands

```bash
python manage.py init_platform          # полная инициализация
python manage.py platform_status        # статистика
python manage.py seed_payment_plans     # тарифы
python manage.py expire_promotions      # сброс boost
```

## Тесты

```bash
cd backend
python manage.py test tests
```
