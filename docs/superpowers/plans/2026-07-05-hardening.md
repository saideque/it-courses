# CodeHive — Security Hardening & Finishing Plan

Дата: 2026-07-05 · Роль: senior review
Каждый пункт: правка + проверка. Порядок — по убыванию критичности.

## Найденные проблемы (по severity)

### HIGH
- **H1. Нет валидации критичного окружения на старте.** `process.env.JWT_ACCESS_SECRET!`
  используется без проверки: деплой без секретов поднимется и будет подписывать
  токены `undefined`-секретом (подделываемые/сломанные сессии). → Проверять на
  старте, падать с понятной ошибкой.

### MEDIUM
- **M1. Нет глобального обработчика ошибок.** Необработанные исключения отдают
  дефолтный Fastify 500 с текстом ошибки (info disclosure). → `setErrorHandler`:
  в проде — generic 500 + лог, в деве — детали.
- **M2. `/code/run` без отдельного лимита.** Дорогой эндпоинт (запуск кода в Piston),
  только глобальные 100/мин. → Ужесточить до 20/мин на пользователя/IP.
- **M3. `avatarUrl` принимает `javascript:`/`data:`** (проверено: `zod.url()` их
  пропускает). Рендерится в `<img src>`. → Разрешить только http(s).
- **M4. Нет security-заголовков на фронте.** → Добавить в `next.config.ts`
  X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy.

### LOW
- **L1. Минимальная длина пароля 6.** → Поднять до 8 (register/reset/change).
- **L2. Достижения по стрику отстают.** В `/progress/complete` `checkAndUnlock`
  вызывается до `updateStreak`. → Поменять порядок.
- **L3. `/health` не проверяет БД.** → Пинговать Prisma, отдавать 503 при сбое.
- **L4. Нет README.** → Добавить инструкцию запуска/переменных.

## План работ

1. **H1**: `src/config/env.ts` — валидация обязательных переменных (JWT-секреты
   ≥ 32 символов, DATABASE_URL) при импорте; вызвать в `index.ts` до старта.
2. **M1**: `app.setErrorHandler` в `app.ts` — generic 500 в проде.
3. **M2**: per-route `config.rateLimit` на `/code/run` (20/мин).
4. **M3+L1**: `src/lib/validation.ts` — общая схема пароля (min 8) и `httpUrl`;
   применить в auth и gamification роутах.
5. **L2**: reorder в `routes/progress.ts` (updateStreak → checkAndUnlock).
6. **L3**: `/health` c `prisma.$queryRaw`.
7. **M4**: `headers()` в `next.config.ts`.
8. **L4**: README.md.
9. Прогон: typecheck, lint, тесты (16), сборки, рантайм-проверки каждого фикса.
