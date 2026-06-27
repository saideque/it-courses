# Phase 1: Foundation — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bootstrap the monorepo, configure PostgreSQL schema with Prisma, set up Redis, and wire up shared TypeScript types — giving Phases 2 and 3 a stable foundation to build on.

**Architecture:** Turborepo monorepo with `apps/web` (Next.js) and `apps/api` (Fastify) sharing types from `packages/shared`. All environment config lives in `.env` files at the root and per-app level.

**Tech Stack:** Node.js 20+, pnpm 9+, Turborepo, PostgreSQL 15, Redis 7, Prisma 5, TypeScript 5

---

## File Map

```
it-courses/
├── package.json               ← root workspace + turbo scripts
├── turbo.json                 ← pipeline config
├── pnpm-workspace.yaml        ← workspace packages
├── .env.example               ← template for all env vars
├── .gitignore
├── apps/
│   ├── web/
│   │   └── package.json       ← Next.js app (stub only in Phase 1)
│   └── api/
│       ├── package.json       ← Fastify app (stub only in Phase 1)
│       ├── prisma/
│       │   └── schema.prisma  ← full DB schema
│       └── src/
│           └── lib/
│               └── prisma.ts  ← singleton Prisma client
└── packages/
    └── shared/
        ├── package.json
        └── src/
            └── types.ts       ← shared TS types used by web + api
```

---

### Task 1: Init repo and workspace

**Files:**
- Create: `package.json`
- Create: `pnpm-workspace.yaml`
- Create: `turbo.json`
- Create: `.gitignore`

- [ ] **Step 1: Create root directory and initialise git**

```bash
cd "D:/portfolio 1/it courses"
git init
```

- [ ] **Step 2: Create root `package.json`**

```json
{
  "name": "it-courses",
  "private": true,
  "scripts": {
    "dev": "turbo run dev",
    "build": "turbo run build",
    "test": "turbo run test",
    "lint": "turbo run lint"
  },
  "devDependencies": {
    "turbo": "^2.3.0",
    "typescript": "^5.4.5",
    "@types/node": "^20.12.0"
  },
  "engines": { "node": ">=20", "pnpm": ">=9" }
}
```

- [ ] **Step 3: Create `pnpm-workspace.yaml`**

```yaml
packages:
  - "apps/*"
  - "packages/*"
```

- [ ] **Step 4: Create `turbo.json`**

```json
{
  "$schema": "https://turbo.build/schema.json",
  "globalDotEnv": [".env"],
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": [".next/**", "dist/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "test": {
      "dependsOn": ["^build"]
    },
    "lint": {}
  }
}
```

- [ ] **Step 5: Create `.gitignore`**

```
node_modules/
.env
.env.local
dist/
.next/
.turbo/
```

- [ ] **Step 6: Install root deps**

```bash
pnpm install
```

Expected: `node_modules/.pnpm` created, no errors.

- [ ] **Step 7: Commit**

```bash
git add .
git commit -m "feat: init turborepo monorepo"
```

---

### Task 2: Shared types package

**Files:**
- Create: `packages/shared/package.json`
- Create: `packages/shared/tsconfig.json`
- Create: `packages/shared/src/types.ts`

- [ ] **Step 1: Create package**

```bash
mkdir -p "packages/shared/src"
```

- [ ] **Step 2: Create `packages/shared/package.json`**

```json
{
  "name": "@it-courses/shared",
  "version": "0.0.1",
  "private": true,
  "main": "./src/types.ts",
  "exports": {
    ".": "./src/types.ts"
  }
}
```

- [ ] **Step 3: Create `packages/shared/tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "declaration": true,
    "outDir": "./dist"
  },
  "include": ["src"]
}
```

- [ ] **Step 4: Write `packages/shared/src/types.ts`**

```typescript
// ─── Auth ────────────────────────────────────────────────────────────────────

export interface User {
  id: string
  email: string
  role: 'FREE' | 'PREMIUM' | 'ADMIN'
  createdAt: string
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
}

// ─── Courses ─────────────────────────────────────────────────────────────────

export type Difficulty = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED'
export type CourseCategory = 'FRONTEND' | 'BACKEND' | 'DEVOPS' | 'API'

export interface Course {
  id: string
  slug: string
  title: string
  description: string
  language: string          // e.g. 'javascript', 'python'
  iconColor: string         // brand hex, e.g. '#F7DF1E'
  category: CourseCategory
  difficulty: Difficulty
  isPremium: boolean
  lessonCount: number
}

export interface Lesson {
  id: string
  courseId: string
  order: number
  title: string
  theory: string            // markdown
  starterCode: string
  testCases: TestCase[]
  isPremium: boolean
  xpReward: number
}

export interface TestCase {
  id: string
  description: string
  expectedOutput: string
}

// ─── Progress ────────────────────────────────────────────────────────────────

export interface UserProgress {
  lessonId: string
  completed: boolean
  xpEarned: number
  completedAt: string | null
}

export interface UserStats {
  totalXp: number
  currentStreak: number
  longestStreak: number
  completedLessons: number
  completedCourses: number
}

// ─── Code execution ──────────────────────────────────────────────────────────

export interface CodeSubmission {
  lessonId: string
  code: string
  language: string
}

export interface CodeResult {
  passed: boolean
  results: TestResult[]
  stdout: string | null
  stderr: string | null
  compileOutput: string | null
}

export interface TestResult {
  testCaseId: string
  description: string
  passed: boolean
  actualOutput: string | null
}

// ─── API responses ───────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T
  message?: string
}

export interface ApiError {
  error: string
  statusCode: number
}

// ─── Gamification ────────────────────────────────────────────────────────────

export type AchievementType =
  | 'FIRST_LESSON'
  | 'FIRST_COURSE'
  | 'STREAK_7'
  | 'STREAK_30'
  | 'XP_100'
  | 'XP_1000'

export interface Achievement {
  id: string
  type: AchievementType
  label: string
  unlockedAt: string
}
```

- [ ] **Step 5: Commit**

```bash
git add packages/
git commit -m "feat: add shared types package"
```

---

### Task 3: API app scaffold

**Files:**
- Create: `apps/api/package.json`
- Create: `apps/api/tsconfig.json`
- Create: `apps/api/src/lib/prisma.ts`

- [ ] **Step 1: Create directory structure**

```bash
mkdir -p "apps/api/src/lib"
mkdir -p "apps/api/prisma"
```

- [ ] **Step 2: Create `apps/api/package.json`**

```json
{
  "name": "@it-courses/api",
  "version": "0.0.1",
  "private": true,
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js",
    "test": "vitest run",
    "db:generate": "prisma generate",
    "db:migrate": "prisma migrate dev",
    "db:push": "prisma db push",
    "db:seed": "tsx prisma/seed.ts"
  },
  "dependencies": {
    "@it-courses/shared": "workspace:*",
    "@prisma/client": "^5.13.0",
    "fastify": "^4.27.0",
    "@fastify/cors": "^9.0.1",
    "@fastify/jwt": "^8.0.1",
    "@fastify/helmet": "^11.1.1",
    "@fastify/rate-limit": "^9.1.0",
    "bcrypt": "^5.1.1",
    "ioredis": "^5.3.2",
    "zod": "^3.23.0",
    "axios": "^1.7.2",
    "dotenv": "^16.4.5"
  },
  "devDependencies": {
    "prisma": "^5.13.0",
    "tsx": "^4.11.0",
    "vitest": "^1.6.0",
    "@types/bcrypt": "^5.0.2",
    "typescript": "^5.4.5"
  }
}
```

- [ ] **Step 3: Create `apps/api/tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "CommonJS",
    "moduleResolution": "Node",
    "outDir": "dist",
    "rootDir": "src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist"]
}
```

- [ ] **Step 4: Install api deps**

```bash
cd apps/api && pnpm install && cd ../..
```

- [ ] **Step 5: Commit**

```bash
git add apps/api/
git commit -m "feat: scaffold api app"
```

---

### Task 4: Prisma schema

**Files:**
- Create: `apps/api/prisma/schema.prisma`

- [ ] **Step 1: Write full schema**

```prisma
// apps/api/prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Role {
  FREE
  PREMIUM
  ADMIN
}

enum Difficulty {
  BEGINNER
  INTERMEDIATE
  ADVANCED
}

enum CourseCategory {
  FRONTEND
  BACKEND
  DEVOPS
  API
}

enum AchievementType {
  FIRST_LESSON
  FIRST_COURSE
  STREAK_7
  STREAK_30
  XP_100
  XP_1000
}

model User {
  id           String    @id @default(cuid())
  email        String    @unique
  passwordHash String
  role         Role      @default(FREE)
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt

  progress     UserProgress[]
  streak       UserStreak?
  achievements Achievement[]
  subscription Subscription?
  refreshTokens RefreshToken[]
}

model RefreshToken {
  id        String   @id @default(cuid())
  token     String   @unique
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  expiresAt DateTime
  createdAt DateTime @default(now())
}

model Course {
  id          String         @id @default(cuid())
  slug        String         @unique
  title       String
  description String
  language    String
  iconColor   String
  category    CourseCategory
  difficulty  Difficulty
  isPremium   Boolean        @default(false)
  order       Int            @default(0)
  createdAt   DateTime       @default(now())

  lessons Lesson[]
}

model Lesson {
  id          String  @id @default(cuid())
  courseId    String
  course      Course  @relation(fields: [courseId], references: [id], onDelete: Cascade)
  order       Int
  title       String
  theory      String  @db.Text
  starterCode String  @db.Text
  isPremium   Boolean @default(false)
  xpReward    Int     @default(10)
  createdAt   DateTime @default(now())

  testCases TestCase[]
  progress  UserProgress[]

  @@unique([courseId, order])
}

model TestCase {
  id             String @id @default(cuid())
  lessonId       String
  lesson         Lesson @relation(fields: [lessonId], references: [id], onDelete: Cascade)
  description    String
  expectedOutput String
  order          Int    @default(0)
}

model UserProgress {
  id          String   @id @default(cuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  lessonId    String
  lesson      Lesson   @relation(fields: [lessonId], references: [id], onDelete: Cascade)
  completed   Boolean  @default(false)
  xpEarned    Int      @default(0)
  completedAt DateTime?
  createdAt   DateTime @default(now())

  @@unique([userId, lessonId])
}

model UserStreak {
  id               String   @id @default(cuid())
  userId           String   @unique
  user             User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  currentStreak    Int      @default(0)
  longestStreak    Int      @default(0)
  lastActivityDate DateTime?
  updatedAt        DateTime @updatedAt
}

model Achievement {
  id          String          @id @default(cuid())
  userId      String
  user        User            @relation(fields: [userId], references: [id], onDelete: Cascade)
  type        AchievementType
  unlockedAt  DateTime        @default(now())

  @@unique([userId, type])
}

model Subscription {
  id        String   @id @default(cuid())
  userId    String   @unique
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  stripeId  String?  @unique
  status    String   @default("inactive")
  expiresAt DateTime?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

- [ ] **Step 2: Generate Prisma client**

```bash
cd apps/api && pnpm db:generate
```

Expected: `Generated Prisma Client` in output, `node_modules/.prisma` created.

- [ ] **Step 3: Create `apps/api/src/lib/prisma.ts`**

```typescript
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error'] : ['error'],
  })

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}
```

- [ ] **Step 4: Commit**

```bash
cd ../.. && git add apps/api/prisma/ apps/api/src/
git commit -m "feat: add prisma schema and client singleton"
```

---

### Task 5: Environment config

**Files:**
- Create: `.env.example`
- Create: `apps/api/.env` (local only, gitignored)

- [ ] **Step 1: Create `.env.example`**

```bash
# Root .env.example
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/it_courses"
REDIS_URL="redis://localhost:6379"
JWT_ACCESS_SECRET="change-me-access-secret-min-32-chars"
JWT_REFRESH_SECRET="change-me-refresh-secret-min-32-chars"
JWT_ACCESS_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"
JUDGE0_API_URL="https://judge0-ce.p.rapidapi.com"
JUDGE0_API_KEY="your-rapidapi-key"
NODE_ENV="development"
PORT="4000"
CORS_ORIGIN="http://localhost:3000"
```

- [ ] **Step 2: Copy to real `.env` and fill values**

```bash
cp .env.example apps/api/.env
```

Edit `apps/api/.env` with real local values (Postgres password, etc).

- [ ] **Step 3: Start local Postgres and Redis (Docker)**

```bash
docker run -d --name it-courses-pg \
  -e POSTGRES_DB=it_courses \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -p 5432:5432 \
  postgres:15

docker run -d --name it-courses-redis \
  -p 6379:6379 \
  redis:7
```

- [ ] **Step 4: Run first migration**

```bash
cd apps/api && pnpm db:migrate --name init
```

Expected: `Database migrations applied` and tables visible in Postgres.

- [ ] **Step 5: Commit env example**

```bash
cd ../.. && git add .env.example
git commit -m "feat: add env config template"
```

---

### Task 6: DB seed — 20 courses + sample lessons

**Files:**
- Create: `apps/api/prisma/seed.ts`

- [ ] **Step 1: Write seed file**

```typescript
// apps/api/prisma/seed.ts
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const courses = [
  { slug: 'html',       title: 'HTML',       language: 'html',       iconColor: '#E34F26', category: 'FRONTEND' as const, difficulty: 'BEGINNER' as const,      isPremium: false, order: 1,  description: 'Основы разметки веб-страниц с нуля.' },
  { slug: 'css',        title: 'CSS',        language: 'css',        iconColor: '#2196F3', category: 'FRONTEND' as const, difficulty: 'BEGINNER' as const,      isPremium: false, order: 2,  description: 'Стилизация, Flexbox, Grid и анимации.' },
  { slug: 'javascript', title: 'JavaScript', language: 'javascript', iconColor: '#F7DF1E', category: 'FRONTEND' as const, difficulty: 'BEGINNER' as const,      isPremium: false, order: 3,  description: 'Язык программирования веба.' },
  { slug: 'typescript', title: 'TypeScript', language: 'typescript', iconColor: '#3178C6', category: 'FRONTEND' as const, difficulty: 'INTERMEDIATE' as const,  isPremium: false, order: 4,  description: 'Типизированный JavaScript.' },
  { slug: 'react',      title: 'React',      language: 'jsx',        iconColor: '#61DAFB', category: 'FRONTEND' as const, difficulty: 'INTERMEDIATE' as const,  isPremium: false, order: 5,  description: 'UI-библиотека от Meta.' },
  { slug: 'nextjs',     title: 'Next.js',    language: 'jsx',        iconColor: '#FFFFFF', category: 'FRONTEND' as const, difficulty: 'INTERMEDIATE' as const,  isPremium: true,  order: 6,  description: 'React-фреймворк с SSR и App Router.' },
  { slug: 'angular',    title: 'Angular',    language: 'typescript', iconColor: '#DD0031', category: 'FRONTEND' as const, difficulty: 'ADVANCED' as const,      isPremium: true,  order: 7,  description: 'Enterprise UI-фреймворк от Google.' },
  { slug: 'sass',       title: 'SASS/SCSS',  language: 'css',        iconColor: '#CC6699', category: 'FRONTEND' as const, difficulty: 'BEGINNER' as const,      isPremium: false, order: 8,  description: 'Препроцессор CSS.' },
  { slug: 'rxjs',       title: 'RxJS',       language: 'typescript', iconColor: '#B7178C', category: 'FRONTEND' as const, difficulty: 'ADVANCED' as const,      isPremium: true,  order: 9,  description: 'Реактивное программирование.' },
  { slug: 'nodejs',     title: 'Node.js',    language: 'javascript', iconColor: '#68A063', category: 'BACKEND' as const,  difficulty: 'INTERMEDIATE' as const,  isPremium: false, order: 10, description: 'JavaScript на сервере.' },
  { slug: 'python',     title: 'Python',     language: 'python',     iconColor: '#3572A5', category: 'BACKEND' as const,  difficulty: 'BEGINNER' as const,      isPremium: false, order: 11, description: 'Лаконичный язык для всего.' },
  { slug: 'java',       title: 'Java',       language: 'java',       iconColor: '#B07219', category: 'BACKEND' as const,  difficulty: 'INTERMEDIATE' as const,  isPremium: true,  order: 12, description: 'Строго типизированный OOP.' },
  { slug: 'cpp',        title: 'C++',        language: 'cpp',        iconColor: '#F34B7D', category: 'BACKEND' as const,  difficulty: 'ADVANCED' as const,      isPremium: true,  order: 13, description: 'Системное программирование.' },
  { slug: 'sql',        title: 'SQL',        language: 'sql',        iconColor: '#336791', category: 'BACKEND' as const,  difficulty: 'BEGINNER' as const,      isPremium: false, order: 14, description: 'Реляционные базы данных.' },
  { slug: 'mongodb',    title: 'MongoDB',    language: 'javascript', iconColor: '#47A248', category: 'BACKEND' as const,  difficulty: 'INTERMEDIATE' as const,  isPremium: false, order: 15, description: 'NoSQL документная база.' },
  { slug: 'git',        title: 'Git',        language: 'bash',       iconColor: '#F05032', category: 'DEVOPS' as const,   difficulty: 'BEGINNER' as const,      isPremium: false, order: 16, description: 'Контроль версий.' },
  { slug: 'docker',     title: 'Docker',     language: 'bash',       iconColor: '#2496ED', category: 'DEVOPS' as const,   difficulty: 'INTERMEDIATE' as const,  isPremium: true,  order: 17, description: 'Контейнеризация приложений.' },
  { slug: 'jira',       title: 'JIRA',       language: 'text',       iconColor: '#0052CC', category: 'DEVOPS' as const,   difficulty: 'BEGINNER' as const,      isPremium: false, order: 18, description: 'Agile-управление проектами.' },
  { slug: 'rest-api',   title: 'REST API',   language: 'javascript', iconColor: '#FF6B35', category: 'API' as const,      difficulty: 'INTERMEDIATE' as const,  isPremium: false, order: 19, description: 'Проектирование HTTP API.' },
  { slug: 'graphql',    title: 'GraphQL',    language: 'javascript', iconColor: '#E10098', category: 'API' as const,      difficulty: 'INTERMEDIATE' as const,  isPremium: true,  order: 20, description: 'Язык запросов для API.' },
]

async function main() {
  console.log('Seeding courses...')

  for (const courseData of courses) {
    const course = await prisma.course.upsert({
      where: { slug: courseData.slug },
      update: {},
      create: courseData,
    })

    // Create 3 sample lessons per course (first 3 always free)
    for (let i = 1; i <= 3; i++) {
      await prisma.lesson.upsert({
        where: { courseId_order: { courseId: course.id, order: i } },
        update: {},
        create: {
          courseId: course.id,
          order: i,
          title: `Урок ${i}: ${i === 1 ? 'Введение' : i === 2 ? 'Основы' : 'Практика'}`,
          theory: `## Урок ${i}\n\nТеоретический материал для урока ${i} курса ${course.title}.`,
          starterCode: `// Напишите ваш код здесь\n`,
          isPremium: false,
          xpReward: 10,
          testCases: {
            create: [
              { description: 'Базовый тест', expectedOutput: 'ok', order: 1 }
            ]
          }
        },
      })
    }

    console.log(`  ✓ ${course.title}`)
  }

  console.log('Seed complete.')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
```

- [ ] **Step 2: Run seed**

```bash
cd apps/api && pnpm db:seed
```

Expected: 20 `✓ CourseName` lines, `Seed complete.`

- [ ] **Step 3: Verify in DB**

```bash
cd apps/api && npx prisma studio
```

Open `http://localhost:5555` and confirm Course table has 20 rows.

- [ ] **Step 4: Commit**

```bash
cd ../.. && git add apps/api/prisma/seed.ts
git commit -m "feat: add db seed with 20 courses"
```

---

### Task 7: Web app scaffold

**Files:**
- Create: `apps/web/package.json`
- Create: `apps/web/tsconfig.json`
- Create: `apps/web/next.config.ts`
- Create: `apps/web/tailwind.config.ts`

- [ ] **Step 1: Create Next.js app**

```bash
cd apps && pnpm create next-app@latest web \
  --typescript --tailwind --eslint \
  --app --src-dir --no-import-alias
```

- [ ] **Step 2: Add deps to `apps/web/package.json`**

```bash
cd web && pnpm add \
  @it-courses/shared \
  @monaco-editor/react \
  zustand \
  framer-motion \
  lucide-react \
  react-markdown \
  remark-gfm \
  axios \
  clsx \
  tailwind-merge
```

- [ ] **Step 3: Update `apps/web/tailwind.config.ts` with dark theme palette**

```typescript
import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: {
          page: '#0D0D12',
          card: '#1A1A22',
          elevated: '#23232E',
        },
        border: {
          DEFAULT: '#2A2A33',
          strong: '#3A3A45',
        },
        text: {
          primary: '#E8E8EC',
          muted: '#9A9AA5',
          hint: '#6B6B78',
        },
        accent: {
          DEFAULT: '#FF6B35',
          hover: '#E85A28',
          dim: 'rgba(255,107,53,0.15)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        card: '12px',
        btn: '9px',
      },
    },
  },
  plugins: [],
}

export default config
```

- [ ] **Step 4: Add Google Fonts to `apps/web/src/app/layout.tsx`**

```typescript
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin', 'cyrillic'] })

export const metadata: Metadata = {
  title: 'CodeHive — учись программировать',
  description: '20+ интерактивных курсов по программированию бесплатно',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className="dark">
      <body className={`${inter.className} bg-bg-page text-text-primary min-h-screen`}>
        {children}
      </body>
    </html>
  )
}
```

- [ ] **Step 5: Update `apps/web/src/app/globals.css`**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  * { box-sizing: border-box; }
  ::selection { background: rgba(255,107,53,0.3); }
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: #0D0D12; }
  ::-webkit-scrollbar-thumb { background: #2A2A33; border-radius: 3px; }
}
```

- [ ] **Step 6: Start dev server and verify**

```bash
cd apps/web && pnpm dev
```

Open `http://localhost:3000` — should show default Next.js page with dark background `#0D0D12`.

- [ ] **Step 7: Commit**

```bash
cd ../.. && git add apps/web/
git commit -m "feat: scaffold Next.js web app with dark theme config"
```

---

**Phase 1 complete.** Verify with:
```bash
# From root
pnpm dev   # starts both web (3000) and api (4000)
```

Next: [Phase 2 — Backend](./2026-06-27-phase-2-backend.md)
