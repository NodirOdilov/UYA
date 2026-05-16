# Политика безопасности

## Поддерживаемые версии

| Версия | Поддержка |
|--------|-----------|
| **2.3.x** (текущая) | Активная: исправления по мере обнаружения |
| **< 2.3** | Не поддерживается |

Актуальный номер: [`VERSION`](VERSION).

---

## Сообщить об уязвимости

1. **Не создавайте публичный issue** с эксплойтом.
2. [GitHub Security Advisories](https://github.com/NodirOdilov/Uya/security/advisories/new) или приватный контакт [Nodir Odilov](https://github.com/NodirOdilov). Репозиторий: [github.com/NodirOdilov/Uya](https://github.com/NodirOdilov/Uya).
3. Дождитесь подтверждения перед публичным раскрытием.

### Отчёт должен содержать

| Поле | Описание |
|------|----------|
| Тип | XSS, IDOR, JWT, утечка данных и т.д. |
| Компонент | `frontend`, `backend`, `telegram-bot`, `mobile`, Docker |
| Шаги | Минимальный сценарий воспроизведения |
| Версия | `VERSION` + hash коммита |
| Влияние | Какие данные под угрозой |

---

## Области повышенного внимания

### Backend (Django / DRF)

- JWT: TTL, refresh, отзыв при смене пароля
- Права на объявления (`IsOwnerOrReadOnly`, `/mine/`, `/publish/`)
- Загрузка медиа (тип, размер, path traversal)
- CORS и `ALLOWED_HOSTS`
- Mass assignment в serializers

### Frontend (Web)

- `uya_access_token` в `localStorage` (риск XSS)
- Пользовательский контент в объявлениях и чате
- Маскирование телефонов (`+998 XX XXX XX XX`) — не публиковать реальные номера в seed

### Telegram Bot

- `BOT_TOKEN` только в `.env`, не в репозитории
- JWT сессии в Redis — изоляция по `telegram_id`
- Не логировать пароли пользователей при `/login`

### Mobile (Expo)

- JWT в AsyncStorage
- `EXPO_PUBLIC_*` не содержит секретов (только публичный URL API)
- Certificate pinning (рекомендуется для production)

### Инфраструктура

- Секреты в `.env` (в `.gitignore`)
- Закрытые порты PostgreSQL / Redis
- Django Admin за VPN или IP whitelist

---

## Сроки реагирования

| Этап | Срок |
|------|------|
| Подтверждение отчёта | до 3 рабочих дней |
| Оценка серьёзности | до 7 рабочих дней |
| Критические исправления | приоритетно |
| Advisory после патча | по согласованию |

---

## Безопасная разработка

- `DEBUG=False`, уникальный `SECRET_KEY` в production
- Ограничить `CORS_ALLOWED_ORIGINS` (web, Expo, mobile)
- Обновлять `pip` / `npm` зависимости
- `python manage.py check --deploy` перед релизом
- Не включать PII в seed JSON и скриншоты

Подробнее: [CONTRIBUTING.md](CONTRIBUTING.md).

---

**Версия документа:** 2.0 · **Платформа:** Uya v2.3.0
