# Завершение сайта CodeHive — план реализации

> **For agentic workers:** Реализуется по фазам. Шаги отмечены `- [ ]`.
> Связанный дизайн: `docs/superpowers/specs/2026-06-29-site-completion-design.md`.

**Goal:** Довести каркас CodeHive до полноценного продукта: реальный контент,
исполнение кода всех ключевых языков, оплата Stripe, профиль, поиск, сброс
пароля, error-страницы.

**Architecture:** Монорепо (Fastify API + Next.js web + Prisma/Postgres).
Гибридное исполнение кода (JS/TS в браузере, остальное через self-hosted
Piston в Docker). Stripe Checkout + webhook для premium.

**Tech Stack:** Fastify 4, Prisma 5, Next.js 16, Tailwind v4, Piston, Stripe,
ioredis, Vitest.

---

## Фаза 1 — Миграция схемы БД

**Files:** Modify `apps/api/prisma/schema.prisma`; затем `prisma migrate`.

- [ ] Добавить enum `CheckType { STDOUT, CONTAINS }`.
- [ ] `TestCase.checkType CheckType @default(STDOUT)`.
- [ ] `User.name String?`, `User.avatarUrl String?`.
- [ ] Новая модель `PasswordResetToken { id, userId, user, token @unique, expiresAt, createdAt }`.
- [ ] `pnpm db:push` (Neon, без shadow-БД) + `pnpm db:generate`.
- [ ] Обновить типы в `packages/shared` (CheckType, поля профиля).

## Фаза 2 — Piston code runner (Docker)

**Files:** Create `docker-compose.yml`, `scripts/piston-install.mjs`,
`apps/api/src/services/pistonService.ts`; Modify `apps/api/src/routes/code.ts`,
`apps/api/src/services/codeService.ts`, `apps/web/src/lib/api.ts`,
`apps/web/src/app/courses/[slug]/lesson/[lessonId]/page.tsx`,
`apps/web/src/lib/codeRunner.ts`.

- [ ] `docker-compose.yml` — сервис `piston` (`ghcr.io/engineer-man/piston`), порт 2000.
- [ ] `docker compose up -d` и проверка `GET http://localhost:2000/api/v2/runtimes`.
- [ ] `scripts/piston-install.mjs` — POST `/api/v2/packages` для python, java, c++, sqlite3, bash, typescript.
- [ ] `pistonService.ts` — `execute({code, language, stdin})` → POST `/api/v2/execute`, маппинг language→{language,version}.
- [ ] `POST /code/run` в `routes/code.ts` — вызывает pistonService, возвращает `{stdout, stderr, code}`.
- [ ] `api.code.run()` в web `lib/api.ts`.
- [ ] Урок: для не-JS/TS исполняемых языков звать `api.code.run`; сравнение по `checkType`.
- [ ] Env: `PISTON_URL=http://localhost:2000` в `.env` и `.env.example`.

## Фаза 3 — Реальный контент уроков

**Files:** Create `apps/api/prisma/content/{html,css,javascript,typescript,python,sql}.ts`
и `apps/api/prisma/content/intro.ts` (вводные для остальных 14);
Modify `apps/api/prisma/seed.ts`.

- [ ] Тип урока контента: `{ title, theory, starterCode, xpReward, tests: {description, expectedOutput, checkType?}[] }`.
- [ ] 6 флагманов — по 8–12 уроков с реальной теорией, заданиями, тестами.
  - HTML/CSS: тесты `CONTAINS`. JS/TS/Python/SQL: тесты `STDOUT`.
- [ ] `intro.ts` — по 3 осмысленных вводных урока для остальных 14 курсов.
- [ ] `seed.ts` — импорт контента, upsert уроков + пересоздание тестов (deleteMany→create).
- [ ] `pnpm db:seed`, визуальная проверка нескольких уроков через API.

## Фаза 4 — Stripe Checkout

**Files:** Create `apps/api/src/routes/billing.ts`, `apps/api/src/services/billingService.ts`;
Modify `apps/api/src/app.ts`, `apps/web/src/lib/api.ts`, `apps/web/src/app/premium/page.tsx`.

- [ ] `npm i stripe` в api.
- [ ] `billingService` — `createCheckout(userId)`, `handleWebhook(event)`.
- [ ] `POST /billing/checkout` (auth) → `{url}`; `POST /billing/webhook` (raw body, проверка подписи).
- [ ] Webhook: `checkout.session.completed` → Subscription active + User.role=PREMIUM; `customer.subscription.deleted` → FREE.
- [ ] Raw-body парсер для `/billing/webhook` (Fastify `addContentTypeParser`).
- [ ] Фронтенд `/premium`: кнопка → `api.billing.checkout()` → редирект.
- [ ] Env: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_ID`, `APP_URL`.

## Фаза 5 — Профиль и настройки

**Files:** Create `apps/web/src/app/profile/page.tsx`;
Modify `apps/api/src/routes/gamification.ts` (или новый `me`),
`apps/api/src/services/authService.ts`, `apps/web/src/lib/api.ts`,
`apps/web/src/components/layout/Navbar.tsx`.

- [ ] `PATCH /me/profile` (name, avatarUrl), `PATCH /me/password` (currentPassword, newPassword).
- [ ] `authService.updateProfile`, `authService.changePassword` (проверка старого хеша).
- [ ] Страница `/profile`: форма имени/аватара, форма смены пароля, блок статистики.
- [ ] Ссылка на профиль в Navbar.

## Фаза 6 — Сброс пароля

**Files:** Create `apps/api/src/lib/mailer.ts`,
`apps/web/src/app/auth/forgot-password/page.tsx`,
`apps/web/src/app/auth/reset-password/page.tsx`;
Modify `apps/api/src/routes/auth.ts`, `apps/api/src/services/authService.ts`,
`apps/web/src/lib/api.ts`, `apps/web/src/app/auth/login/page.tsx`.

- [ ] `mailer.ts` — `sendMail({to, subject, html})`; dev: лог в консоль, прод: Resend/SMTP по env.
- [ ] `POST /auth/forgot` — найти юзера, создать токен (1ч), отправить ссылку. Всегда 200 (не раскрывать существование email).
- [ ] `POST /auth/reset` — валидировать токен, сменить пароль, удалить токен + refresh-токены.
- [ ] Страницы forgot/reset + ссылка «Забыли пароль?» на логине.

## Фаза 7 — Поиск и error-страницы

**Files:** Create `apps/web/src/app/not-found.tsx`, `apps/web/src/app/error.tsx`,
`apps/web/src/app/loading.tsx`; Modify `apps/web/src/app/courses/page.tsx`,
`apps/web/src/components/courses/FilterBar.tsx`.

- [ ] Поле поиска в каталоге — client-side фильтр по title/description.
- [ ] `not-found.tsx` (404), `error.tsx` (client boundary, 500), `loading.tsx` — тёмная тема + маскот.

## Фаза 8 — Тесты и финальная сборка

**Files:** Create `apps/api/tests/{progress,gamification}.test.ts`.

- [ ] Юнит-тесты progress (complete lesson → XP, идемпотентность) и gamification (stats, streak).
- [ ] `pnpm --filter @it-courses/api test` — всё зелёное.
- [ ] `pnpm --filter web build` — сборка без ошибок.
- [ ] Финальный typecheck обоих пакетов.

---

## Самопроверка плана

- Покрытие спеки: п.1→Ф3, п.2→Ф2, п.3→Ф4, п.4→Ф5, п.5→Ф7(поиск),
  п.6→Ф7(error), п.7→Ф6. Схема→Ф1. Тесты→Ф8. ✓
- Внешние зависимости: Stripe-ключи (Ф4) — от пользователя; email (Ф6) —
  опционально, dev-режим работает без ключа.
