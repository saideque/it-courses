# Phase 2: Backend — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a complete REST API with Fastify covering auth (JWT), courses, lessons, progress tracking, gamification (XP + streaks), and code execution proxy to Judge0.

**Architecture:** Fastify app with plugin-based architecture. Each route group is a separate Fastify plugin registered with a prefix. Services hold business logic and call Prisma. Middleware (`authenticate`) is a Fastify decorator.

**Tech Stack:** Node.js 20, Fastify 4, Prisma 5, bcrypt, @fastify/jwt, ioredis, Zod (validation), Vitest (tests), Judge0 CE via RapidAPI

**Prerequisites:** Phase 1 complete (DB migrated, seeded, env configured).

---

## File Map

```
apps/api/src/
├── index.ts                     ← start server, load .env
├── app.ts                       ← build Fastify app, register plugins
├── plugins/
│   ├── cors.ts                  ← @fastify/cors config
│   ├── jwt.ts                   ← @fastify/jwt config + token helpers
│   └── redis.ts                 ← ioredis instance as fastify decorator
├── middleware/
│   └── authenticate.ts          ← preHandler that verifies JWT access token
├── routes/
│   ├── auth.ts                  ← POST /auth/register, login, refresh, logout
│   ├── courses.ts               ← GET /courses, /courses/:slug
│   ├── lessons.ts               ← GET /courses/:slug/lessons, /lessons/:id
│   ├── progress.ts              ← GET/POST /progress
│   ├── gamification.ts          ← GET /me/stats, /me/achievements
│   └── code.ts                  ← POST /code/submit
├── services/
│   ├── authService.ts           ← register, login, refresh logic
│   ├── courseService.ts         ← course + lesson queries
│   ├── progressService.ts       ← mark complete, calc XP
│   ├── gamificationService.ts   ← streak update, achievement unlock
│   └── codeService.ts           ← judge0 call + test evaluation
└── lib/
    └── prisma.ts                ← (already created in Phase 1)
apps/api/tests/
├── auth.test.ts
├── courses.test.ts
├── progress.test.ts
└── gamification.test.ts
```

---

### Task 1: Entry point and Fastify app setup

**Files:**
- Create: `apps/api/src/index.ts`
- Create: `apps/api/src/app.ts`

- [ ] **Step 1: Write `apps/api/src/index.ts`**

```typescript
import 'dotenv/config'
import { buildApp } from './app'

const start = async () => {
  const app = await buildApp()
  const port = parseInt(process.env.PORT ?? '4000', 10)

  try {
    await app.listen({ port, host: '0.0.0.0' })
    console.log(`API running on http://localhost:${port}`)
  } catch (err) {
    app.log.error(err)
    process.exit(1)
  }
}

start()
```

- [ ] **Step 2: Write `apps/api/src/app.ts`**

```typescript
import Fastify, { FastifyInstance } from 'fastify'
import { registerCors } from './plugins/cors'
import { registerJwt } from './plugins/jwt'
import { registerRedis } from './plugins/redis'
import { authRoutes } from './routes/auth'
import { coursesRoutes } from './routes/courses'
import { lessonsRoutes } from './routes/lessons'
import { progressRoutes } from './routes/progress'
import { gamificationRoutes } from './routes/gamification'
import { codeRoutes } from './routes/code'

export async function buildApp(): Promise<FastifyInstance> {
  const app = Fastify({
    logger: process.env.NODE_ENV === 'development',
  })

  await registerCors(app)
  await registerJwt(app)
  await registerRedis(app)

  app.register(authRoutes, { prefix: '/auth' })
  app.register(coursesRoutes, { prefix: '/courses' })
  app.register(lessonsRoutes, { prefix: '/lessons' })
  app.register(progressRoutes, { prefix: '/progress' })
  app.register(gamificationRoutes, { prefix: '/me' })
  app.register(codeRoutes, { prefix: '/code' })

  app.get('/health', async () => ({ status: 'ok' }))

  return app
}
```

- [ ] **Step 3: Verify it runs**

```bash
cd apps/api && pnpm dev
```

Expected: `API running on http://localhost:4000`

```bash
curl http://localhost:4000/health
# {"status":"ok"}
```

- [ ] **Step 4: Commit**

```bash
cd ../.. && git add apps/api/src/
git commit -m "feat: fastify app entry point and plugin registration"
```

---

### Task 2: Plugins (CORS, JWT, Redis)

**Files:**
- Create: `apps/api/src/plugins/cors.ts`
- Create: `apps/api/src/plugins/jwt.ts`
- Create: `apps/api/src/plugins/redis.ts`

- [ ] **Step 1: Create `apps/api/src/plugins/cors.ts`**

```typescript
import fastifyCors from '@fastify/cors'
import { FastifyInstance } from 'fastify'

export async function registerCors(app: FastifyInstance) {
  await app.register(fastifyCors, {
    origin: process.env.CORS_ORIGIN ?? 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  })
}
```

- [ ] **Step 2: Create `apps/api/src/plugins/jwt.ts`**

```typescript
import fastifyJwt from '@fastify/jwt'
import { FastifyInstance } from 'fastify'

export async function registerJwt(app: FastifyInstance) {
  await app.register(fastifyJwt, {
    secret: {
      private: process.env.JWT_ACCESS_SECRET!,
      public: process.env.JWT_ACCESS_SECRET!,
    },
  })

  // Helper decorators so routes can call app.signAccess(payload)
  app.decorate('signAccess', (payload: object) =>
    app.jwt.sign(payload, { expiresIn: process.env.JWT_ACCESS_EXPIRES_IN ?? '15m' })
  )

  app.decorate('signRefresh', (payload: object) =>
    app.jwt.sign(payload, {
      secret: process.env.JWT_REFRESH_SECRET!,
      expiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? '7d',
    })
  )

  app.decorate('verifyRefresh', (token: string) =>
    app.jwt.verify<{ userId: string }>(token, { secret: process.env.JWT_REFRESH_SECRET! })
  )
}

// Augment Fastify types
declare module 'fastify' {
  interface FastifyInstance {
    signAccess(payload: object): string
    signRefresh(payload: object): string
    verifyRefresh(token: string): { userId: string }
  }
}
```

- [ ] **Step 3: Create `apps/api/src/plugins/redis.ts`**

```typescript
import Redis from 'ioredis'
import { FastifyInstance } from 'fastify'

export async function registerRedis(app: FastifyInstance) {
  const redis = new Redis(process.env.REDIS_URL ?? 'redis://localhost:6379')

  redis.on('error', (err) => app.log.error({ err }, 'Redis error'))

  app.decorate('redis', redis)

  app.addHook('onClose', async () => {
    await redis.quit()
  })
}

declare module 'fastify' {
  interface FastifyInstance {
    redis: Redis
  }
}
```

- [ ] **Step 4: Commit**

```bash
git add apps/api/src/plugins/
git commit -m "feat: cors, jwt and redis plugins"
```

---

### Task 3: Auth middleware + service

**Files:**
- Create: `apps/api/src/middleware/authenticate.ts`
- Create: `apps/api/src/services/authService.ts`

- [ ] **Step 1: Create `apps/api/src/middleware/authenticate.ts`**

```typescript
import { FastifyReply, FastifyRequest } from 'fastify'

export async function authenticate(req: FastifyRequest, reply: FastifyReply) {
  try {
    await req.jwtVerify()
  } catch {
    reply.status(401).send({ error: 'Unauthorized', statusCode: 401 })
  }
}

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: { userId: string; email: string; role: string }
    user: { userId: string; email: string; role: string }
  }
}
```

- [ ] **Step 2: Create `apps/api/src/services/authService.ts`**

```typescript
import bcrypt from 'bcrypt'
import { prisma } from '../lib/prisma'

const SALT_ROUNDS = 12

export const authService = {
  async register(email: string, password: string) {
    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) throw new Error('EMAIL_TAKEN')

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS)
    const user = await prisma.user.create({
      data: { email, passwordHash },
      select: { id: true, email: true, role: true, createdAt: true },
    })

    await prisma.userStreak.create({ data: { userId: user.id } })

    return user
  },

  async login(email: string, password: string) {
    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) throw new Error('INVALID_CREDENTIALS')

    const valid = await bcrypt.compare(password, user.passwordHash)
    if (!valid) throw new Error('INVALID_CREDENTIALS')

    return { id: user.id, email: user.email, role: user.role }
  },

  async storeRefreshToken(userId: string, token: string, expiresAt: Date) {
    await prisma.refreshToken.create({ data: { userId, token, expiresAt } })
  },

  async rotateRefreshToken(oldToken: string, userId: string, newToken: string, expiresAt: Date) {
    await prisma.refreshToken.deleteMany({ where: { token: oldToken } })
    await prisma.refreshToken.create({ data: { userId, token: newToken, expiresAt } })
  },

  async isRefreshTokenValid(token: string): Promise<boolean> {
    const record = await prisma.refreshToken.findUnique({ where: { token } })
    if (!record) return false
    if (record.expiresAt < new Date()) {
      await prisma.refreshToken.delete({ where: { token } })
      return false
    }
    return true
  },

  async revokeRefreshToken(token: string) {
    await prisma.refreshToken.deleteMany({ where: { token } })
  },
}
```

- [ ] **Step 3: Commit**

```bash
git add apps/api/src/middleware/ apps/api/src/services/authService.ts
git commit -m "feat: auth middleware and service"
```

---

### Task 4: Auth routes

**Files:**
- Create: `apps/api/src/routes/auth.ts`
- Create: `apps/api/tests/auth.test.ts`

- [ ] **Step 1: Write failing test `apps/api/tests/auth.test.ts`**

```typescript
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { buildApp } from '../src/app'
import { FastifyInstance } from 'fastify'

let app: FastifyInstance

beforeAll(async () => {
  app = await buildApp()
  await app.ready()
})

afterAll(async () => {
  await app.close()
})

describe('POST /auth/register', () => {
  it('creates a user and returns tokens', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/auth/register',
      payload: { email: `test+${Date.now()}@example.com`, password: 'Password123!' },
    })
    expect(res.statusCode).toBe(201)
    const body = res.json()
    expect(body.data.accessToken).toBeTruthy()
    expect(body.data.refreshToken).toBeTruthy()
  })

  it('returns 409 for duplicate email', async () => {
    const email = `dup+${Date.now()}@example.com`
    await app.inject({ method: 'POST', url: '/auth/register', payload: { email, password: 'Abc123!' } })
    const res = await app.inject({ method: 'POST', url: '/auth/register', payload: { email, password: 'Abc123!' } })
    expect(res.statusCode).toBe(409)
  })
})

describe('POST /auth/login', () => {
  it('returns tokens for valid credentials', async () => {
    const email = `login+${Date.now()}@example.com`
    await app.inject({ method: 'POST', url: '/auth/register', payload: { email, password: 'Pass123!' } })
    const res = await app.inject({ method: 'POST', url: '/auth/login', payload: { email, password: 'Pass123!' } })
    expect(res.statusCode).toBe(200)
    expect(res.json().data.accessToken).toBeTruthy()
  })

  it('returns 401 for wrong password', async () => {
    const email = `bad+${Date.now()}@example.com`
    await app.inject({ method: 'POST', url: '/auth/register', payload: { email, password: 'Correct1!' } })
    const res = await app.inject({ method: 'POST', url: '/auth/login', payload: { email, password: 'Wrong1!' } })
    expect(res.statusCode).toBe(401)
  })
})
```

- [ ] **Step 2: Run test to confirm it fails**

```bash
cd apps/api && pnpm test
```

Expected: FAIL — `Cannot find module '../src/routes/auth'`

- [ ] **Step 3: Create `apps/api/src/routes/auth.ts`**

```typescript
import { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { authService } from '../services/authService'
import { authenticate } from '../middleware/authenticate'

const bodySchema = z.object({
  email: z.string().email(),
  password: z.string().min(6).max(72),
})

const REFRESH_EXPIRES_MS = 7 * 24 * 60 * 60 * 1000

export async function authRoutes(app: FastifyInstance) {
  app.post('/register', async (req, reply) => {
    const parsed = bodySchema.safeParse(req.body)
    if (!parsed.success) return reply.status(400).send({ error: 'Validation error', statusCode: 400 })

    const { email, password } = parsed.data
    try {
      const user = await authService.register(email, password)
      const accessToken = app.signAccess({ userId: user.id, email: user.email, role: user.role })
      const refreshToken = app.signRefresh({ userId: user.id })
      await authService.storeRefreshToken(user.id, refreshToken, new Date(Date.now() + REFRESH_EXPIRES_MS))
      return reply.status(201).send({ data: { accessToken, refreshToken, user } })
    } catch (err: any) {
      if (err.message === 'EMAIL_TAKEN') return reply.status(409).send({ error: 'Email already in use', statusCode: 409 })
      throw err
    }
  })

  app.post('/login', async (req, reply) => {
    const parsed = bodySchema.safeParse(req.body)
    if (!parsed.success) return reply.status(400).send({ error: 'Validation error', statusCode: 400 })

    const { email, password } = parsed.data
    try {
      const user = await authService.login(email, password)
      const accessToken = app.signAccess({ userId: user.id, email: user.email, role: user.role })
      const refreshToken = app.signRefresh({ userId: user.id })
      await authService.storeRefreshToken(user.id, refreshToken, new Date(Date.now() + REFRESH_EXPIRES_MS))
      return reply.send({ data: { accessToken, refreshToken, user } })
    } catch {
      return reply.status(401).send({ error: 'Invalid credentials', statusCode: 401 })
    }
  })

  app.post('/refresh', async (req, reply) => {
    const { refreshToken } = req.body as { refreshToken?: string }
    if (!refreshToken) return reply.status(400).send({ error: 'Missing refresh token', statusCode: 400 })

    try {
      const payload = app.verifyRefresh(refreshToken)
      const valid = await authService.isRefreshTokenValid(refreshToken)
      if (!valid) return reply.status(401).send({ error: 'Invalid token', statusCode: 401 })

      const newAccessToken = app.signAccess({ userId: payload.userId })
      const newRefreshToken = app.signRefresh({ userId: payload.userId })
      await authService.rotateRefreshToken(refreshToken, payload.userId, newRefreshToken, new Date(Date.now() + REFRESH_EXPIRES_MS))

      return reply.send({ data: { accessToken: newAccessToken, refreshToken: newRefreshToken } })
    } catch {
      return reply.status(401).send({ error: 'Invalid token', statusCode: 401 })
    }
  })

  app.post('/logout', { preHandler: authenticate }, async (req, reply) => {
    const { refreshToken } = req.body as { refreshToken?: string }
    if (refreshToken) await authService.revokeRefreshToken(refreshToken)
    return reply.send({ data: { ok: true } })
  })
}
```

- [ ] **Step 4: Run tests — expect PASS**

```bash
cd apps/api && pnpm test tests/auth.test.ts
```

Expected: 4 passing tests.

- [ ] **Step 5: Commit**

```bash
cd ../.. && git add apps/api/src/routes/auth.ts apps/api/tests/auth.test.ts
git commit -m "feat: auth routes (register, login, refresh, logout)"
```

---

### Task 5: Course and lesson routes

**Files:**
- Create: `apps/api/src/services/courseService.ts`
- Create: `apps/api/src/routes/courses.ts`
- Create: `apps/api/src/routes/lessons.ts`
- Create: `apps/api/tests/courses.test.ts`

- [ ] **Step 1: Write failing test `apps/api/tests/courses.test.ts`**

```typescript
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { buildApp } from '../src/app'
import { FastifyInstance } from 'fastify'

let app: FastifyInstance
beforeAll(async () => { app = await buildApp(); await app.ready() })
afterAll(async () => { await app.close() })

describe('GET /courses', () => {
  it('returns array of courses', async () => {
    const res = await app.inject({ method: 'GET', url: '/courses' })
    expect(res.statusCode).toBe(200)
    const body = res.json()
    expect(Array.isArray(body.data)).toBe(true)
    expect(body.data.length).toBeGreaterThan(0)
    expect(body.data[0]).toHaveProperty('slug')
    expect(body.data[0]).toHaveProperty('lessonCount')
  })
})

describe('GET /courses/:slug', () => {
  it('returns course with lessons for valid slug', async () => {
    const res = await app.inject({ method: 'GET', url: '/courses/javascript' })
    expect(res.statusCode).toBe(200)
    expect(res.json().data.slug).toBe('javascript')
    expect(Array.isArray(res.json().data.lessons)).toBe(true)
  })

  it('returns 404 for invalid slug', async () => {
    const res = await app.inject({ method: 'GET', url: '/courses/not-a-course' })
    expect(res.statusCode).toBe(404)
  })
})
```

- [ ] **Step 2: Run test — expect FAIL**

```bash
cd apps/api && pnpm test tests/courses.test.ts
```

- [ ] **Step 3: Create `apps/api/src/services/courseService.ts`**

```typescript
import { prisma } from '../lib/prisma'

export const courseService = {
  async listCourses() {
    const courses = await prisma.course.findMany({
      orderBy: { order: 'asc' },
      include: { _count: { select: { lessons: true } } },
    })
    return courses.map(c => ({
      id: c.id,
      slug: c.slug,
      title: c.title,
      description: c.description,
      language: c.language,
      iconColor: c.iconColor,
      category: c.category,
      difficulty: c.difficulty,
      isPremium: c.isPremium,
      lessonCount: c._count.lessons,
    }))
  },

  async getCourseBySlug(slug: string, userId?: string) {
    const course = await prisma.course.findUnique({
      where: { slug },
      include: {
        lessons: {
          orderBy: { order: 'asc' },
          select: {
            id: true, order: true, title: true, isPremium: true, xpReward: true,
            progress: userId ? { where: { userId }, select: { completed: true } } : false,
          },
        },
      },
    })
    if (!course) return null
    return course
  },

  async getLessonById(id: string) {
    return prisma.lesson.findUnique({
      where: { id },
      include: { testCases: { orderBy: { order: 'asc' } } },
    })
  },
}
```

- [ ] **Step 4: Create `apps/api/src/routes/courses.ts`**

```typescript
import { FastifyInstance } from 'fastify'
import { courseService } from '../services/courseService'
import { authenticate } from '../middleware/authenticate'

export async function coursesRoutes(app: FastifyInstance) {
  app.get('/', async (req, reply) => {
    const courses = await courseService.listCourses()
    return reply.send({ data: courses })
  })

  app.get('/:slug', async (req, reply) => {
    const { slug } = req.params as { slug: string }
    // optional auth — enriches lessons with user progress
    let userId: string | undefined
    try {
      await req.jwtVerify()
      userId = req.user.userId
    } catch { /* unauthenticated — fine */ }

    const course = await courseService.getCourseBySlug(slug, userId)
    if (!course) return reply.status(404).send({ error: 'Course not found', statusCode: 404 })
    return reply.send({ data: course })
  })
}
```

- [ ] **Step 5: Create `apps/api/src/routes/lessons.ts`**

```typescript
import { FastifyInstance } from 'fastify'
import { courseService } from '../services/courseService'
import { authenticate } from '../middleware/authenticate'

export async function lessonsRoutes(app: FastifyInstance) {
  app.get('/:id', { preHandler: authenticate }, async (req, reply) => {
    const { id } = req.params as { id: string }
    const lesson = await courseService.getLessonById(id)
    if (!lesson) return reply.status(404).send({ error: 'Lesson not found', statusCode: 404 })

    // Gate premium content
    if (lesson.isPremium && req.user.role === 'FREE') {
      return reply.status(403).send({ error: 'Premium required', statusCode: 403 })
    }

    return reply.send({ data: lesson })
  })
}
```

- [ ] **Step 6: Run tests — expect PASS**

```bash
cd apps/api && pnpm test tests/courses.test.ts
```

- [ ] **Step 7: Commit**

```bash
cd ../.. && git add apps/api/src/services/courseService.ts apps/api/src/routes/courses.ts apps/api/src/routes/lessons.ts apps/api/tests/courses.test.ts
git commit -m "feat: courses and lessons routes"
```

---

### Task 6: Progress routes

**Files:**
- Create: `apps/api/src/services/progressService.ts`
- Create: `apps/api/src/routes/progress.ts`
- Create: `apps/api/tests/progress.test.ts`

- [ ] **Step 1: Create `apps/api/src/services/progressService.ts`**

```typescript
import { prisma } from '../lib/prisma'

export const progressService = {
  async getUserProgress(userId: string) {
    const progress = await prisma.userProgress.findMany({
      where: { userId },
      select: { lessonId: true, completed: true, xpEarned: true, completedAt: true },
    })
    const totalXp = progress.reduce((sum, p) => sum + p.xpEarned, 0)
    const completedLessons = progress.filter(p => p.completed).length
    return { progress, totalXp, completedLessons }
  },

  async markLessonComplete(userId: string, lessonId: string): Promise<{ xpEarned: number; alreadyCompleted: boolean }> {
    const lesson = await prisma.lesson.findUnique({ where: { id: lessonId } })
    if (!lesson) throw new Error('LESSON_NOT_FOUND')

    const existing = await prisma.userProgress.findUnique({
      where: { userId_lessonId: { userId, lessonId } },
    })
    if (existing?.completed) return { xpEarned: 0, alreadyCompleted: true }

    await prisma.userProgress.upsert({
      where: { userId_lessonId: { userId, lessonId } },
      update: { completed: true, xpEarned: lesson.xpReward, completedAt: new Date() },
      create: { userId, lessonId, completed: true, xpEarned: lesson.xpReward, completedAt: new Date() },
    })

    return { xpEarned: lesson.xpReward, alreadyCompleted: false }
  },
}
```

- [ ] **Step 2: Create `apps/api/src/routes/progress.ts`**

```typescript
import { FastifyInstance } from 'fastify'
import { progressService } from '../services/progressService'
import { gamificationService } from '../services/gamificationService'
import { authenticate } from '../middleware/authenticate'

export async function progressRoutes(app: FastifyInstance) {
  app.get('/', { preHandler: authenticate }, async (req, reply) => {
    const result = await progressService.getUserProgress(req.user.userId)
    return reply.send({ data: result })
  })

  app.post('/complete', { preHandler: authenticate }, async (req, reply) => {
    const { lessonId } = req.body as { lessonId?: string }
    if (!lessonId) return reply.status(400).send({ error: 'lessonId required', statusCode: 400 })

    try {
      const result = await progressService.markLessonComplete(req.user.userId, lessonId)
      const unlockedAchievements = await gamificationService.checkAndUnlock(req.user.userId)
      await gamificationService.updateStreak(req.user.userId)

      return reply.send({ data: { ...result, unlockedAchievements } })
    } catch (err: any) {
      if (err.message === 'LESSON_NOT_FOUND') return reply.status(404).send({ error: 'Lesson not found', statusCode: 404 })
      throw err
    }
  })
}
```

- [ ] **Step 3: Commit**

```bash
git add apps/api/src/services/progressService.ts apps/api/src/routes/progress.ts
git commit -m "feat: progress routes"
```

---

### Task 7: Gamification service and routes

**Files:**
- Create: `apps/api/src/services/gamificationService.ts`
- Create: `apps/api/src/routes/gamification.ts`
- Create: `apps/api/tests/gamification.test.ts`

- [ ] **Step 1: Create `apps/api/src/services/gamificationService.ts`**

```typescript
import { prisma } from '../lib/prisma'
import { AchievementType } from '@prisma/client'

export const gamificationService = {
  async updateStreak(userId: string): Promise<void> {
    const streak = await prisma.userStreak.findUnique({ where: { userId } })
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    if (!streak) return

    const lastActivity = streak.lastActivityDate ? new Date(streak.lastActivityDate) : null
    if (lastActivity) {
      lastActivity.setHours(0, 0, 0, 0)
      const diffDays = Math.floor((today.getTime() - lastActivity.getTime()) / 86400000)
      if (diffDays === 0) return // already updated today
      if (diffDays === 1) {
        // consecutive day
        const newStreak = streak.currentStreak + 1
        await prisma.userStreak.update({
          where: { userId },
          data: {
            currentStreak: newStreak,
            longestStreak: Math.max(streak.longestStreak, newStreak),
            lastActivityDate: today,
          },
        })
      } else {
        // streak broken
        await prisma.userStreak.update({
          where: { userId },
          data: { currentStreak: 1, lastActivityDate: today },
        })
      }
    } else {
      await prisma.userStreak.update({
        where: { userId },
        data: { currentStreak: 1, longestStreak: 1, lastActivityDate: today },
      })
    }
  },

  async checkAndUnlock(userId: string): Promise<AchievementType[]> {
    const [totalProgress, streak, existing] = await Promise.all([
      prisma.userProgress.aggregate({ where: { userId, completed: true }, _count: true, _sum: { xpEarned: true } }),
      prisma.userStreak.findUnique({ where: { userId } }),
      prisma.achievement.findMany({ where: { userId }, select: { type: true } }),
    ])

    const alreadyUnlocked = new Set(existing.map(a => a.type))
    const toUnlock: AchievementType[] = []
    const completedLessons = totalProgress._count
    const totalXp = totalProgress._sum.xpEarned ?? 0
    const currentStreak = streak?.currentStreak ?? 0

    const checks: [AchievementType, boolean][] = [
      ['FIRST_LESSON', completedLessons >= 1],
      ['XP_100', totalXp >= 100],
      ['XP_1000', totalXp >= 1000],
      ['STREAK_7', currentStreak >= 7],
      ['STREAK_30', currentStreak >= 30],
    ]

    for (const [type, condition] of checks) {
      if (condition && !alreadyUnlocked.has(type)) {
        toUnlock.push(type)
      }
    }

    if (toUnlock.length > 0) {
      await prisma.achievement.createMany({
        data: toUnlock.map(type => ({ userId, type })),
        skipDuplicates: true,
      })
    }

    return toUnlock
  },

  async getUserStats(userId: string) {
    const [progress, streak, achievements] = await Promise.all([
      prisma.userProgress.aggregate({ where: { userId, completed: true }, _count: true, _sum: { xpEarned: true } }),
      prisma.userStreak.findUnique({ where: { userId } }),
      prisma.achievement.findMany({ where: { userId }, orderBy: { unlockedAt: 'desc' } }),
    ])

    return {
      totalXp: progress._sum.xpEarned ?? 0,
      completedLessons: progress._count,
      currentStreak: streak?.currentStreak ?? 0,
      longestStreak: streak?.longestStreak ?? 0,
      achievements,
    }
  },
}
```

- [ ] **Step 2: Create `apps/api/src/routes/gamification.ts`**

```typescript
import { FastifyInstance } from 'fastify'
import { gamificationService } from '../services/gamificationService'
import { authenticate } from '../middleware/authenticate'

export async function gamificationRoutes(app: FastifyInstance) {
  app.get('/stats', { preHandler: authenticate }, async (req, reply) => {
    const stats = await gamificationService.getUserStats(req.user.userId)
    return reply.send({ data: stats })
  })
}
```

- [ ] **Step 3: Commit**

```bash
git add apps/api/src/services/gamificationService.ts apps/api/src/routes/gamification.ts
git commit -m "feat: gamification service (streaks, achievements, XP)"
```

---

### Task 8: Code execution route (Judge0 proxy)

**Files:**
- Create: `apps/api/src/services/codeService.ts`
- Create: `apps/api/src/routes/code.ts`

- [ ] **Step 1: Create `apps/api/src/services/codeService.ts`**

```typescript
import axios from 'axios'
import { prisma } from '../lib/prisma'
import type { CodeResult, TestResult } from '@it-courses/shared'

// Judge0 language IDs
const LANGUAGE_IDS: Record<string, number> = {
  javascript: 63,   // Node.js 12
  typescript: 74,   // TypeScript
  python: 71,       // Python 3
  java: 62,         // Java OpenJDK 13
  cpp: 54,          // C++ GCC 9.2
  sql: 82,          // SQLite 3
  bash: 46,         // Bash
}

async function judge0Submit(sourceCode: string, languageId: number, stdin: string): Promise<string | null> {
  const { data } = await axios.post(
    `${process.env.JUDGE0_API_URL}/submissions?base64_encoded=false&wait=true`,
    { source_code: sourceCode, language_id: languageId, stdin },
    {
      headers: {
        'X-RapidAPI-Key': process.env.JUDGE0_API_KEY ?? '',
        'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com',
        'Content-Type': 'application/json',
      },
      timeout: 10000,
    }
  )
  return data.stdout?.trim() ?? null
}

export const codeService = {
  async submit(lessonId: string, code: string, language: string): Promise<CodeResult> {
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: { testCases: { orderBy: { order: 'asc' } } },
    })
    if (!lesson) throw new Error('LESSON_NOT_FOUND')

    const languageId = LANGUAGE_IDS[language] ?? 63
    const results: TestResult[] = []
    let allPassed = true

    for (const tc of lesson.testCases) {
      let actualOutput: string | null = null
      try {
        actualOutput = await judge0Submit(code, languageId, '')
      } catch {
        actualOutput = null
      }

      const passed = actualOutput?.trim() === tc.expectedOutput.trim()
      if (!passed) allPassed = false
      results.push({ testCaseId: tc.id, description: tc.description, passed, actualOutput })
    }

    return { passed: allPassed, results, stdout: null, stderr: null, compileOutput: null }
  },
}
```

- [ ] **Step 2: Create `apps/api/src/routes/code.ts`**

```typescript
import { FastifyInstance } from 'fastify'
import { codeService } from '../services/codeService'
import { progressService } from '../services/progressService'
import { gamificationService } from '../services/gamificationService'
import { authenticate } from '../middleware/authenticate'

export async function codeRoutes(app: FastifyInstance) {
  app.post('/submit', { preHandler: authenticate }, async (req, reply) => {
    const { lessonId, code, language } = req.body as { lessonId?: string; code?: string; language?: string }
    if (!lessonId || !code || !language) {
      return reply.status(400).send({ error: 'lessonId, code and language required', statusCode: 400 })
    }

    try {
      const result = await codeService.submit(lessonId, code, language)

      if (result.passed) {
        await progressService.markLessonComplete(req.user.userId, lessonId)
        await gamificationService.updateStreak(req.user.userId)
        await gamificationService.checkAndUnlock(req.user.userId)
      }

      return reply.send({ data: result })
    } catch (err: any) {
      if (err.message === 'LESSON_NOT_FOUND') return reply.status(404).send({ error: 'Lesson not found', statusCode: 404 })
      throw err
    }
  })
}
```

- [ ] **Step 3: Test manually**

```bash
# Start API, register a user, get access token, then:
curl -X POST http://localhost:4000/code/submit \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{"lessonId":"<lesson_id>","code":"console.log(\"ok\")","language":"javascript"}'
```

Expected: `{"data":{"passed":true/false,"results":[...],...}}`

- [ ] **Step 4: Commit**

```bash
git add apps/api/src/services/codeService.ts apps/api/src/routes/code.ts
git commit -m "feat: code execution route via judge0"
```

---

**Phase 2 complete.** Full API test suite:

```bash
cd apps/api && pnpm test
```

Expected: all tests passing.

Next: [Phase 3 — Frontend](./2026-06-27-phase-3-frontend.md)
