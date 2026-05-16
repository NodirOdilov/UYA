# Руководство для контрибьюторов

Благодарим за интерес к проекту **Uya Platform** (v2.3). Документ описывает вклад в **монорепозиторий**: веб, backend API, Telegram-бот, мобильное приложение и dev-инструменты.

---

## Содержание

1. [Перед началом](#1-перед-началом)
2. [Структура репозитория](#2-структура-репозитория)
3. [Настройка окружения](#3-настройка-окружения)
4. [Стиль кода и коммитов](#4-стиль-кода-и-коммитов)
5. [Ветки и pull request](#5-ветки-и-pull-request)
6. [Тестирование](#6-тестирование)
7. [Документация](#7-документация)
8. [Сообщить о проблеме](#8-сообщить-о-проблеме)

---

## 1. Перед началом

| Требование | Описание |
|------------|----------|
| Кодекс поведения | [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) |
| Безопасность | Уязвимости — только [SECURITY.md](SECURITY.md) |
| Лицензия | Вклад по [LICENSE](LICENSE) (MIT) |

Рекомендуемая документация:

| Документ | Содержание |
|----------|------------|
| [README.md](README.md) | Обзор экосистемы |
| [backend/README.md](backend/README.md) | Django API |
| [telegram-bot/README.md](telegram-bot/README.md) | Telegram-бот |
| [mobile/README.md](mobile/README.md) | Мобильное приложение |

---

## 2. Структура репозитория

```
Uya/
├── frontend/          # Веб (HTML, CSS, JS, locales, data)
├── backend/           # Django REST API
├── telegram-bot/      # aiogram 3, клиент Telegram
├── mobile/            # Expo React Native (iOS / Android)
├── tools/             # Dev-скрипты
├── VERSION            # 2.3.0
└── docker-compose.yml # db, redis, api, celery, telegram-bot
```

| Область | Каталог |
|---------|---------|
| Веб UI, i18n | `frontend/` |
| API, модели, миграции | `backend/apps/` |
| Настройки Django | `backend/config/` |
| Telegram handlers | `telegram-bot/bot/` |
| Mobile screens | `mobile/app/`, `mobile/src/` |
| Seed, phone bundle | `tools/` |

Не коммитьте: `.env`, `BOT_TOKEN`, `db.sqlite3`, `node_modules/`, `.expo/`.

---

## 3. Настройка окружения

```bash
git clone https://github.com/NodirOdilov/Uya.git
cd Uya
```

### Backend (обязательно для всех клиентов)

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

Корень: `npm run dev:backend`

### Frontend

```bash
npm install
npm run dev:frontend
```

### Telegram Bot

```powershell
cd telegram-bot
python -m venv .venv
.\.venv\Scripts\pip install -r requirements.txt
copy .env.example .env
# BOT_TOKEN от @BotFather
.\.venv\Scripts\python -m bot
```

Корень: `npm run dev:telegram`

### Mobile

```bash
cd mobile
npm install
copy .env.example .env
npm start
```

Корень: `npm run dev:mobile`

### Docker (полный стек)

```bash
docker compose up -d
docker compose exec api python manage.py import_seed
```

### Демо-аккаунт

| Поле | Значение |
|------|----------|
| Email | `demo@uya.uz` |
| Пароль | `password123` |

---

## 4. Стиль кода и коммитов

### Backend (Python)

- PEP 8, комментарии на **русском языке**
- Новые API: serializers, permissions, OpenAPI
- Миграции только через `makemigrations`

### Frontend (JavaScript)

- Цепочка: `api-config.js` → `api.js` → `uya-platform.js` → `main.js`
- Строки UI — в `frontend/locales/`
- Режим `UYA_USE_API=false` не ломать

### Telegram Bot (Python / aiogram)

- Асинхронные handlers, без блокирующих вызовов
- HTTP только через `bot/api_client.py`

### Mobile (TypeScript)

- Строгая типизация в `src/api/types.ts`
- Стили — `src/constants/theme.ts`
- Новые экраны — в `mobile/app/` (expo-router)

### Коммиты

```
feat(mobile): экран уведомлений
feat(telegram): команда /regions
fix(api): CORS для Expo
docs: обновление README
```

---

## 5. Ветки и pull request

| Тип | Пример ветки |
|-----|--------------|
| Функция | `feat/mobile-notifications` |
| Исправление | `fix/telegram-search` |
| Документация | `docs/readme-v2.3` |

### Чеклист PR

- [ ] Backend: `python manage.py check`
- [ ] Затронутые клиенты проверены вручную
- [ ] `.md` обновлены при изменении API или структуры
- [ ] Нет секретов в diff
- [ ] `VERSION` меняется только по согласованию (релиз)

---

## 6. Тестирование

| Компонент | Проверка |
|-----------|----------|
| Backend | `python manage.py check` |
| Web | главная, поиск, карточка, профиль, вход |
| Telegram | `/start`, поиск, `/login`, избранное |
| Mobile | вкладки, карточка, вход, избранное |

---

## 7. Документация

| Изменение | Обновить |
|-----------|----------|
| Новый эндпоинт | `backend/README.md`, `README.md` |
| Telegram | `telegram-bot/README.md` |
| Mobile | `mobile/README.md` |
| Env | `*.env.example` |
| Релиз | `VERSION`, `package.json`, badges |

Вся официальная документация — **на русском языке**, без эмодзи.

---

## 8. Сообщить о проблеме

| Тип | Куда |
|-----|------|
| Баг / улучшение | [GitHub Issues](https://github.com/NodirOdilov/Uya/issues) |
| Уязвимость | [SECURITY.md](SECURITY.md) |
| Кодекс | [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) |

---

**Мейнтейнер:** [Nodir Odilov](https://github.com/NodirOdilov) · [Репозиторий](https://github.com/NodirOdilov/Uya)

**Версия документа:** 2.0 · **Платформа:** Uya v2.3.0
