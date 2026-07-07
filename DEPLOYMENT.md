# Деплой CodeHive

Рекомендуемая продакшн-архитектура (полностью бесплатная, карта не нужна):

| Компонент | Платформа | Примечание |
|---|---|---|
| Frontend (Next.js) | **Vercel** | идеален для Next.js |
| Backend (Fastify API) | **Render** (free) | Docker, `apps/api/Dockerfile`, есть `render.yaml` |
| PostgreSQL | **Neon** | уже настроен |
| Redis (rate limit) | **Upstash** | нужен корректный пароль |
| Piston (запуск кода) | **VPS** или отложить | см. раздел про привилегии |

Поток: браузер → Vercel (web) → Render (API) → Neon / Upstash / Piston.

> **Про free-тариф Render:** сервис засыпает после 15 минут простоя; первый
> запрос после сна отвечает ~30–50 секунд (плюс Neon может «просыпаться»).
> Для портфолио это нормально. Stripe-вебхуки не теряются — Stripe ретраит.

---

## 0. Подготовка

1. Запушь репозиторий на GitHub (приватный — ок).
2. Убедись, что `.env` и `.env.local` **не** в гите (они в `.gitignore`).
3. Заведи аккаунты: [Vercel](https://vercel.com), [Render](https://render.com)
   (без карты). Neon и Upstash уже есть.

---

## 1. База данных (Neon) — готово

`DATABASE_URL` уже есть. Перед первым деплоем применить схему и сид с локальной
машины (Neon один и тот же для dev/prod, либо заведи отдельную prod-ветку в Neon):

```bash
pnpm --filter @it-courses/api db:push
pnpm --filter @it-courses/api db:seed
```

## 2. Redis (Upstash)

Возьми строку `rediss://default:<пароль>@<host>:6379` из [console.upstash.com](https://console.upstash.com)
(вкладка **Connect → Node (ioredis)**), скопируй целиком. Понадобится как
`REDIS_URL` в Render. Без неё лимитер работает in-memory (не критично).

## 3. Backend API (Render)

**Вариант A — через Blueprint (проще).** В корне репо лежит [`render.yaml`](render.yaml):

1. Render → **New → Blueprint** → выбери GitHub-репозиторий.
2. Render прочитает `render.yaml` и предложит создать сервис `codehive-api`
   (JWT-секреты сгенерирует сам). Останется заполнить помеченные переменные:
   `DATABASE_URL`, `CORS_ORIGIN`, `APP_URL` (+ опциональные).
3. **Apply** → соберётся образ и появится домен `https://codehive-api.onrender.com`.

**Вариант B — вручную.**

1. Render → **New → Web Service** → выбрать репозиторий.
2. Настройки:
   - **Language**: Docker
   - **Root Directory**: пусто (корень репо — Dockerfile тянет весь воркспейс)
   - **Dockerfile Path**: `apps/api/Dockerfile`
   - **Instance Type**: Free
3. **Environment Variables**:

   | Переменная | Значение |
   |---|---|
   | `NODE_ENV` | `production` |
   | `PORT` | `4000` |
   | `DATABASE_URL` | из Neon |
   | `JWT_ACCESS_SECRET` | случайные ≥32 симв. (`openssl rand -hex 32`) |
   | `JWT_REFRESH_SECRET` | другие случайные ≥32 симв. |
   | `CORS_ORIGIN` | URL фронта на Vercel (заполнить после шага 5) |
   | `APP_URL` | URL фронта на Vercel |
   | `REDIS_URL` | из Upstash (опц.) |
   | `PISTON_URL` | URL Piston (опц., см. шаг 4) |
   | `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET` / `STRIPE_PRICE_ID` | из Stripe (опц.) |
   | `RESEND_API_KEY` / `MAIL_FROM` | для писем сброса (опц.) |

4. **Create Web Service** → Render соберёт образ и выдаст домен
   `https://<имя>.onrender.com`. Это твой `NEXT_PUBLIC_API_URL`.
5. Проверка: открой `https://<api-домен>/health` → `{"status":"ok","db":"up"}`
   (первый запрос после простоя может занять до минуты — это сон free-тарифа).

## 4. Piston (запуск Python/Java/C++/SQL)

> ⚠️ **Piston требует привилегированного контейнера** (изоляция nsjail).
> Render/Railway/Vercel такие контейнеры **не разрешают**. Варианты:

**A. Отложить (проще всего).** Не задавай `PISTON_URL` — JS/TS-уроки работают
(исполняются в браузере), а не-JS показывают «сервис недоступен» (API отдаёт 502,
фронт обрабатывает). Полностью рабочий сайт без Piston.

**B. Бесплатная VM Oracle Cloud** (Always Free, ARM 2 OCPU / 12 GB) или дешёвый
VPS (Hetzner/DigitalOcean, ~4€/мес). На сервере с Docker:

```bash
git clone <repo> && cd it-courses
docker compose up -d                 # поднимет Piston на :2000
node scripts/piston-install.mjs      # доустановит языки
```

Затем открой порт 2000 (лучше за nginx/файрволом, доступ только с Render) и
задай в Render `PISTON_URL=http://<vps-ip>:2000`.
На ARM (Oracle) предварительно проверь, что образ Piston поддерживает arm64.

## 5. Frontend (Vercel)

1. Vercel → **Add New → Project** → импортируй репозиторий.
2. **Root Directory**: `apps/web` (Vercel сам определит pnpm-workspace и Next.js).
3. **Environment Variables**:

   | Переменная | Значение |
   |---|---|
   | `NEXT_PUBLIC_API_URL` | URL API с Render (шаг 3) |

4. Deploy → получишь `https://<project>.vercel.app`.

## 6. Связать всё вместе

1. В Render укажи `CORS_ORIGIN` и `APP_URL` = URL с Vercel → сервис передеплоится.
2. (Stripe) В [dashboard.stripe.com](https://dashboard.stripe.com) → Webhooks →
   endpoint `https://<api-домен>/billing/webhook`, событие `checkout.session.completed`;
   секрет вебхука → `STRIPE_WEBHOOK_SECRET` в Render.
3. CSP: `connect-src` подставляет `NEXT_PUBLIC_API_URL` на этапе сборки Vercel —
   убедись, что переменная задана до билда (иначе останется localhost).

## 7. Smoke-тест после деплоя

- [ ] `GET /health` → ok (подожди холодный старт)
- [ ] Регистрация/вход на сайте
- [ ] JS-урок: код запускается, XP начисляется
- [ ] (если Piston) Python-урок исполняется
- [ ] Каталог, поиск, профиль, сброс пароля
- [ ] DevTools → нет ошибок CORS/CSP в консоли

## Частые проблемы

- **Первый запрос висит ~30–50 с** → это сон free-тарифа Render (15 мин простоя)
  плюс возможный cold start Neon. Лечится платным тарифом или внешним
  пингером (uptime-монитор раз в 10 минут).
- **CORS-ошибки в браузере** → `CORS_ORIGIN` в Render не совпадает с доменом Vercel.
- **Prisma «engine» падает** → образ уже ставит `openssl`; клиент генерируется
  внутри контейнера под нужную платформу (см. Dockerfile).
- **CSP блокирует API** → `NEXT_PUBLIC_API_URL` не был задан при сборке Vercel.
- **Старт API падает** → не заданы/короткие `JWT_*` секреты (валидатор окружения).

## Альтернативы Render

Тот же Dockerfile работает без изменений на **Koyeb** (1 бесплатный сервис,
scale-to-zero через час), **Google Cloud Run** (щедрый free tier, нужна карта)
и **Railway** ($5 кредита в первый месяц, дальше $1/мес — фактически платно).
