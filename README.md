# CodeHive

Интерактивная платформа для изучения программирования — 20+ курсов с
проверяемыми заданиями, запуском кода, геймификацией и premium-подпиской.
Вдохновлено coddy.tech; тёмный минималистичный интерфейс в духе Linear.

## Стек

- **Монорепо**: Turborepo + pnpm workspaces (`apps/web`, `apps/api`, `packages/shared`)
- **Frontend**: Next.js 16 (App Router), Tailwind CSS v4, Zustand, Monaco Editor
- **Backend**: Fastify 4, Prisma 5, PostgreSQL (Neon), JWT-аутентификация
- **Исполнение кода**: JS/TS — в браузере (Web Worker); Python/Java/C++/SQL/… — self-hosted [Piston](https://github.com/engineer-man/piston) в Docker
- **Оплата**: Stripe Checkout · **Rate limiting**: Redis (in-memory fallback)

## Требования

Node.js ≥ 20, pnpm ≥ 9, Docker (для не-JS языков), PostgreSQL (или облачный Neon).

## Быстрый старт

```bash
pnpm install

# 1. Переменные окружения
cp .env.example apps/api/.env      # заполнить DATABASE_URL и JWT-секреты
echo "NEXT_PUBLIC_API_URL=http://localhost:4000" > apps/web/.env.local

# 2. База данных
pnpm --filter @it-courses/api db:push
pnpm --filter @it-courses/api db:seed

# 3. Piston (для Python/Java/C++/SQL)
docker compose up -d
node scripts/piston-install.mjs

# 4. Запуск (API :4000 + web :3000)
pnpm dev
```

## Переменные окружения

Полный список — в [`.env.example`](.env.example). Обязательные:

| Переменная | Назначение |
|---|---|
| `DATABASE_URL` | PostgreSQL (Neon) |
| `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` | секреты JWT (≥ 32 символов, разные) |

Опциональные: `REDIS_URL` (rate limit), `PISTON_URL`, `STRIPE_*` (оплата),
`RESEND_API_KEY` (письма сброса пароля; без ключа ссылки печатаются в консоль).

## Команды

```bash
pnpm dev                                  # весь стек
pnpm --filter @it-courses/api test        # юнит-тесты API (vitest)
pnpm --filter web lint                    # ESLint
pnpm --filter web build                   # прод-сборка фронтенда
```

## Деплой

Продакшн-развёртывание (Vercel + Render + Neon + Upstash, всё бесплатно) описано в
[DEPLOYMENT.md](DEPLOYMENT.md). Для Render есть Blueprint — [`render.yaml`](render.yaml).
API упакован в [`apps/api/Dockerfile`](apps/api/Dockerfile)
(сборка из корня репо: `docker build -f apps/api/Dockerfile -t codehive-api .`).

## Структура

```
apps/api      Fastify API — routes/ services/ plugins/ prisma/
apps/web      Next.js — app/ components/ store/ lib/
packages/shared  Общие TypeScript-типы
scripts       piston-install.mjs
docs/superpowers  Спеки и планы реализации
```
