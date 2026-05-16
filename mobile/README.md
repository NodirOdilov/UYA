<div align="center">

# Uya Mobile

*Нативное мобильное приложение платформы Uya v2.3 — iOS и Android на Expo React Native с единым REST API.*

<br>

![Version](https://img.shields.io/badge/version-2.3.0-2d9d8f?style=for-the-badge)
![Expo](https://img.shields.io/badge/Expo-52-000020?style=for-the-badge&logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React_Native-0.76-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-3178C6?style=for-the-badge&logo=typescript&logoColor=white)

</div>

---

## Содержание

1. [Назначение](#1-назначение)
2. [Экраны и функции](#2-экраны-и-функции)
3. [Технологический стек](#3-технологический-стек)
4. [Структура проекта](#4-структура-проекта)
5. [Быстрый старт](#5-быстрый-старт)
6. [Подключение к API](#6-подключение-к-api)
7. [Переменные окружения](#7-переменные-окружения)
8. [Сборка и публикация](#8-сборка-и-публикация)
9. [Диагностика](#9-диагностика)

---

## 1. Назначение

**Uya Mobile** — официальный мобильный клиент экосистемы Uya. Приложение обращается к тому же Django API, что веб-сайт и Telegram-бот.

| Параметр | Значение |
|----------|----------|
| Платформы | iOS, Android (Expo Go / standalone) |
| Навигация | Expo Router (file-based) |
| Версия | `2.3.0` ([`../VERSION`](../VERSION)) |
| API | `/api/v1/` + JWT |

Документация монорепозитория: [`../README.md`](../README.md).

---

## 2. Экраны и функции

| Экран | Маршрут | Функция |
|-------|---------|---------|
| Главная | `/(tabs)/` | Топ объявлений, счётчик каталога |
| Поиск | `/(tabs)/search` | Текст, фильтр аренда/продажа |
| Избранное | `/(tabs)/favorites` | Список с JWT |
| Профиль | `/(tabs)/profile` | Вход, выход, данные пользователя |
| Карточка | `/listing/[id]` | Детали, кнопка «В избранное» |
| Вход | `/auth/login` | Email + пароль |

---

## 3. Технологический стек

| Слой | Технология |
|------|------------|
| Framework | Expo SDK 52 |
| UI | React Native 0.76 |
| Язык | TypeScript 5.3 |
| Навигация | expo-router 4 |
| HTTP | fetch + AsyncStorage (JWT) |
| Иконки | @expo/vector-icons |

---

## 4. Структура проекта

```
mobile/
├── app/                      # Expo Router (экраны)
│   ├── _layout.tsx           # Root + AuthProvider
│   ├── (tabs)/
│   │   ├── _layout.tsx       # Tab bar
│   │   ├── index.tsx         # Главная
│   │   ├── search.tsx
│   │   ├── favorites.tsx
│   │   └── profile.tsx
│   ├── listing/[id].tsx
│   └── auth/login.tsx
├── src/
│   ├── api/
│   │   ├── client.ts         # REST-клиент
│   │   └── types.ts
│   ├── components/
│   │   ├── ListingCard.tsx
│   │   └── LoadingView.tsx
│   ├── constants/
│   │   ├── config.ts
│   │   └── theme.ts
│   ├── hooks/
│   │   └── useAuth.tsx
│   └── utils/
│       └── format.ts
├── app.json
├── package.json
└── .env.example
```

---

## 5. Быстрый старт

```bash
cd mobile
npm install
copy .env.example .env
npm start
```

Из корня: `npm run dev:mobile`

| Действие | Клавиша в Expo CLI |
|----------|-------------------|
| Android emulator | `a` |
| iOS simulator | `i` |
| QR для устройства | сканировать в Expo Go |

### Демо-аккаунт

| Поле | Значение |
|------|----------|
| Email | `demo@uya.uz` |
| Пароль | `password123` |

---

## 6. Подключение к API

Backend должен быть запущен: `npm run dev:backend`

| Среда | `EXPO_PUBLIC_API_BASE_URL` |
|-------|----------------------------|
| iOS Simulator | `http://127.0.0.1:8000` |
| Android Emulator | `http://10.0.2.2:8000` |
| Физическое устройство | `http://<IP-вашего-ПК>:8000` |

Убедитесь, что в `backend/.env` в `CORS_ALLOWED_ORIGINS` разрешён origin Expo (при необходимости добавьте `http://localhost:8081`).

---

## 7. Переменные окружения

Файл [`.env.example`](.env.example):

| Переменная | Описание | По умолчанию |
|------------|----------|--------------|
| `EXPO_PUBLIC_API_BASE_URL` | Базовый URL API | `http://127.0.0.1:8000` |
| `EXPO_PUBLIC_API_PREFIX` | Префикс | `/api/v1` |

Также задаётся в `app.json` → `expo.extra`.

---

## 8. Сборка и публикация

```bash
# Development build
npx expo prebuild

# Android APK (EAS)
npx eas build --platform android

# iOS (требуется Apple Developer)
npx eas build --platform ios
```

Перед публикацией замените `EXPO_PUBLIC_API_BASE_URL` на production URL API.

---

## 9. Диагностика

| Проблема | Решение |
|----------|---------|
| Network request failed | Проверьте URL API и firewall |
| 401 на избранном | Войдите через Профиль |
| Пустой каталог | `import_seed` на backend |
| CORS error | Добавьте origin в `CORS_ALLOWED_ORIGINS` |

---

<div align="center">

**Uya Mobile v2.3** — жильё без посредников в кармане.

<br>

[`../README.md`](../README.md) · [`../telegram-bot/README.md`](../telegram-bot/README.md)

<br>

[github.com/NodirOdilov/Uya](https://github.com/NodirOdilov/Uya)

</div>
