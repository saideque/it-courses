# Завершение сайта CodeHive — дизайн

Дата: 2026-06-29
Статус: на утверждении

## Цель

Довести каркас сайта (готов) до полноценного продукта: реальный учебный
контент, исполнение кода для всех ключевых языков, рабочая оплата premium и
недостающие пользовательские страницы.

## Текущее состояние (из аудита)

Готово: монорепо, 8 страниц, 20 компонентов, вся backend-логика (auth,
courses, lessons, progress, gamification), Redis + rate-limit, JS/TS
исполнение в браузере, 20 курсов в каталоге.

Пробел: контент уроков — заглушки (60 уроков с фейковыми тестами), не-JS
языки не исполняются, нет реальной оплаты, нет профиля/поиска/сброса
пароля/error-страниц.

## Решения по объёму (утверждены пользователем)

1. Контент: 6 флагманов глубоко + остальные базово.
2. Code runner: Piston в Docker для не-JS языков.
3. Оплата: реальный Stripe Checkout.
4. Доп. функции: профиль/настройки, поиск по курсам, 404/error, сброс пароля.

---

## 1. Реальный контент уроков

**Флагманы (8–12 уроков каждый):** HTML, CSS, JavaScript, TypeScript, Python, SQL.
**Остальные 14 курсов:** по 3 качественных вводных урока.

**Структура контента.** Вынести из монолитного `seed.ts` в `prisma/content/`:
один файл на флагман (`html.ts`, `css.ts`, `javascript.ts`, `typescript.ts`,
`python.ts`, `sql.ts`), каждый экспортирует массив уроков; `seed.ts` их
импортирует. Не-флагманы — короткие вводные массивы там же.

**Тесты уроков — два типа проверки (новое поле `checkType` в TestCase):**
- `STDOUT` (по умолчанию): сравнение вывода исполнения с `expectedOutput`.
  Применяется для JS, TS, Python, SQL, Node и др. исполняемых языков.
- `CONTAINS`: проверка, что в коде ученика есть подстрока/паттерн из
  `expectedOutput`. Применяется для HTML и CSS (нет stdout для сравнения).

Каждый урок: реальная теория (Markdown), осмысленный `starterCode`, 1–3
реальных теста.

## 2. Исполнение кода через Piston (Docker)

**Гибридная модель:**
- JS/TS — остаются client-side (мгновенно, без нагрузки на сервер).
- Python, Java, C++, SQL и пр. — через self-hosted Piston.

**Инфраструктура:** `docker-compose.yml` поднимает Piston
(`ghcr.io/engineer-man/piston`). Скрипт `scripts/piston-install.sh`
доустанавливает нужные рантаймы через Piston package API (python, java, c++,
sqlite3 и т.д.).

**API:** переписать `codeService` на вызов Piston `/api/v2/execute`. Эндпоинт
`POST /code/run` принимает `{ code, language, stdin? }`, возвращает
`{ stdout, stderr, code }`. URL Piston в env: `PISTON_URL`.

**Фронтенд:** `lib/codeRunner.ts` — `isRunnableLanguage` остаётся для JS/TS
(client-side); для остальных исполняемых языков урок вызывает `api.code.run`.
Маппинг language → Piston language+version в одном месте.

## 3. Оплата premium через Stripe

**Backend:** новый роут `billing`:
- `POST /billing/checkout` — создаёт Stripe Checkout Session (подписка
  PREMIUM), требует auth, возвращает `url` для редиректа.
- `POST /billing/webhook` — обрабатывает `checkout.session.completed` и
  `customer.subscription.deleted`: обновляет `Subscription` + роль User на
  PREMIUM/FREE. Подпись вебхука проверяется через `STRIPE_WEBHOOK_SECRET`.

Модель `Subscription` уже есть (`stripeId`, `status`, `expiresAt`).

**Фронтенд:** на `/premium` кнопка «Оформить» → `api.billing.checkout()` →
редирект на Stripe. После оплаты возврат на `/dashboard?upgraded=1`.

**Env (нужны от пользователя, тестовые):** `STRIPE_SECRET_KEY`,
`STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_STRIPE_*` при необходимости.

## 4. Профиль и настройки

Страница `/profile`: смена имени, смена пароля, аватар (URL/инициалы),
статистика обучения (XP, стрик, пройдено уроков).

**Backend:** `PATCH /me/profile` (name, avatarUrl), `PATCH /me/password`
(старый+новый пароль). **Schema:** добавить `name String?` и
`avatarUrl String?` в User.

## 5. Поиск по курсам

Поле поиска в каталоге `/courses` рядом с существующим `FilterBar`.
Фильтрация client-side по названию/описанию (все курсы уже загружаются).
Без новых эндпоинтов.

## 6. Error-страницы и состояния

Next.js App Router: `not-found.tsx` (404), `error.tsx` (500, client
boundary), `loading.tsx` для разделов. В стиле тёмной темы, с маскотом Bit.

## 7. Сброс пароля

Потоки: `/auth/forgot-password` (ввод email), `/auth/reset-password?token=…`
(новый пароль).

**Backend:** `POST /auth/forgot` (генерирует токен, пишет в
`PasswordResetToken`, отправляет письмо), `POST /auth/reset` (валидирует
токен, ставит новый хеш, удаляет токен). **Schema:** модель
`PasswordResetToken { id, userId, token unique, expiresAt, createdAt }`.

**Email — pluggable отправитель** (`lib/mailer.ts`): в dev по умолчанию
печатает ссылку сброса в консоль (поток работает локально без email-аккаунта);
прод подключает Resend/SMTP через env. Это снимает внешнюю зависимость для
демонстрации.

---

## Изменения схемы (одна миграция)

- `TestCase.checkType` — enum `CheckType { STDOUT, CONTAINS }`, default `STDOUT`.
- `User.name String?`, `User.avatarUrl String?`.
- Новая модель `PasswordResetToken`.

## Внешние зависимости от пользователя

- **Stripe** (обязательно для п.3): тестовые ключи `STRIPE_SECRET_KEY` и
  `STRIPE_WEBHOOK_SECRET` (через `stripe listen` для локальных вебхуков).
- **Email** (опционально для п.7): без ключа сброс пароля работает в
  dev-режиме (ссылка в консоль). Для реальных писем — ключ Resend/SMTP.

## Вне объёма (YAGNI)

Админ-панель управления контентом, сертификаты, соцлогин (OAuth),
верификация email при регистрации, мультиязычность интерфейса.

## Порядок реализации

1. Миграция схемы (checkType, User-поля, PasswordResetToken).
2. Piston: docker-compose + install-скрипт + codeService + фронтенд-вызов.
3. Контент: 6 флагманов + апгрейд остальных + новый seed.
4. Stripe: billing-роут + вебхук + кнопка на /premium.
5. Профиль/настройки + смена пароля.
6. Сброс пароля + mailer.
7. Поиск + error/404/loading-страницы.
8. Юнит-тесты (progress, gamification) + прогон всего, build.
