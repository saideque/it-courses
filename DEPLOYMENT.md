# Деплой CodeHive

Рекомендуемая продакшн-архитектура:

| Компонент | Платформа | Примечание |
|---|---|---|
| Frontend (Next.js) | **Vercel** | идеален для Next.js |
| Backend (Fastify API) | **Railway** | Docker, `apps/api/Dockerfile` |
| PostgreSQL | **Neon** | уже настроен |
| Redis (rate limit) | **Upstash** | нужен корректный пароль |
| Piston (запуск кода) | **VPS** или отложить | см. раздел ниже про привилегии |

Поток: браузер → Vercel (web) → Railway (API) → Neon / Upstash / Piston.

---

## 0. Подготовка

1. Запушь репозиторий на GitHub (приватный — ок).
2. Убедись, что `.env` и `.env.local` **не** в гите (они в `.gitignore`).
3. Заведи аккаунты: [Vercel](https://vercel.com), [Railway](https://railway.app).
   Neon и Upstash уже есть.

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
`REDIS_URL` в Railway. Без неё лимитер работает in-memory (не критично).

## 3. Backend API (Railway)

1. Railway → **New Project → Deploy from GitHub repo** → выбрать репозиторий.
2. В настройках сервиса:
   - **Root Directory**: `/` (корень репо — Dockerfile тянет весь воркспейс)
   - **Build**: Dockerfile, путь `apps/api/Dockerfile` (Railway подхватит автоматически, если указать)
3. **Variables** (Settings → Variables):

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

4. Deploy → Railway соберёт образ и выдаст домен вида `https://xxx.up.railway.app`
   (Settings → Networking → **Generate Domain**). Это твой `NEXT_PUBLIC_API_URL`.
5. Проверка: открой `https://<api-домен>/health` → `{"status":"ok","db":"up"}`.

## 4. Piston (запуск Python/Java/C++/SQL)

> ⚠️ **Piston требует привилегированного контейнера** (изоляция nsjail).
> Railway/Render/Vercel такие контейнеры **не разрешают**. Варианты:

**A. Отложить (проще всего).** Не задавай `PISTON_URL` — JS/TS-уроки работают
(исполняются в браузере), а не-JS показывают «сервис недоступен» (API отдаёт 502,
фронт обрабатывает). Полностью рабочий сайт без Piston.

**B. Дешёвый VPS** (Hetzner/DigitalOcean, ~4€/мес). На сервере с Docker:

```bash
git clone <repo> && cd it-courses
docker compose up -d                 # поднимет Piston на :2000
node scripts/piston-install.mjs      # доустановит языки
```

Затем открой порт 2000 (лучше за nginx/файрволом, доступ только с IP Railway) и
задай в Railway `PISTON_URL=http://<vps-ip>:2000`.

## 5. Frontend (Vercel)

1. Vercel → **Add New → Project** → импортируй репозиторий.
2. **Root Directory**: `apps/web` (Vercel сам определит pnpm-workspace и Next.js).
3. **Environment Variables**:

   | Переменная | Значение |
   |---|---|
   | `NEXT_PUBLIC_API_URL` | URL API с Railway (шаг 3.4) |

4. Deploy → получишь `https://<project>.vercel.app`.

## 6. Связать всё вместе

1. В Railway укажи `CORS_ORIGIN` и `APP_URL` = URL с Vercel → передеплой API.
2. (Stripe) В [dashboard.stripe.com](https://dashboard.stripe.com) → Webhooks →
   endpoint `https://<api-домен>/billing/webhook`, событие `checkout.session.completed`;
   секрет вебхука → `STRIPE_WEBHOOK_SECRET` в Railway.
3. CSP: `connect-src` подставляет `NEXT_PUBLIC_API_URL` на этапе сборки Vercel —
   убедись, что переменная задана до билда (иначе останется localhost).

## 7. Smoke-тест после деплоя

- [ ] `GET /health` → ok
- [ ] Регистрация/вход на сайте
- [ ] JS-урок: код запускается, XP начисляется
- [ ] (если Piston) Python-урок исполняется
- [ ] Каталог, поиск, профиль, сброс пароля
- [ ] DevTools → нет ошибок CORS/CSP в консоли

## Частые проблемы

- **CORS-ошибки в браузере** → `CORS_ORIGIN` в Railway не совпадает с доменом Vercel.
- **Prisma «engine» падает на Railway** → образ уже ставит `openssl`; клиент
  генерируется внутри контейнера под нужную платформу (см. Dockerfile).
- **CSP блокирует API** → `NEXT_PUBLIC_API_URL` не был задан при сборке Vercel.
- **Старт API падает** → не заданы/короткие `JWT_*` секреты (валидатор окружения).
