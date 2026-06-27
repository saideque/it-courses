# IT Courses Platform — Design Spec

## Overview

Programming education platform inspired by coddy.tech. Dark minimal aesthetic (coddy.tech structure + Linear.app dark mode). 20+ interactive courses taught through an in-browser code editor.

## Visual Design

| Token | Value |
|---|---|
| Page background | `#0D0D12` |
| Card surface | `#1A1A22` |
| Border | `#2A2A33` |
| Text primary | `#E8E8EC` |
| Text muted | `#9A9AA5` |
| Accent (CTA, streaks) | `#FF6B35` |

Mascot: "Bit" — small friendly robot, dark-theme friendly, coral eyes/accents.  
Font: Inter (Google Fonts). Icons: Tabler Icons + language brand SVGs.

## Architecture

```
apps/
  web/    → Next.js 14 App Router + TypeScript + Tailwind
  api/    → Node.js + Fastify + Prisma
packages/
  shared/ → Shared TypeScript types
```

**Monorepo:** Turborepo  
**Database:** PostgreSQL + Redis (sessions/cache)  
**Code execution:** Judge0 API (free tier)  
**Auth:** JWT (access 15m + refresh 7d)  
**Deploy:** Vercel (web) + Railway (api)

## Courses (20 total)

### Frontend / Web
1. HTML — 24 lessons
2. CSS — 28 lessons
3. JavaScript — 42 lessons
4. TypeScript — 36 lessons
5. React — 38 lessons
6. Next.js — 30 lessons
7. Angular — 30 lessons
8. SASS/SCSS — 18 lessons
9. RxJS — 22 lessons

### Backend / Runtime
10. Node.js — 34 lessons
11. Python — 40 lessons
12. Java — 36 lessons
13. C++ — 32 lessons
14. SQL — 28 lessons
15. MongoDB — 24 lessons

### DevOps / Tools
16. Git — 22 lessons
17. Docker — 26 lessons
18. JIRA — 16 lessons

### APIs & Protocols
19. REST API — 20 lessons
20. GraphQL — 22 lessons

## Key Pages

| Route | Description |
|---|---|
| `/` | Landing — hero, stats, course grid |
| `/courses` | Full catalog with filters |
| `/courses/[slug]` | Course overview + lesson list |
| `/courses/[slug]/lesson/[id]` | Split: theory + Monaco editor |
| `/dashboard` | User progress, streaks, achievements |
| `/auth/login` | Login |
| `/auth/register` | Register |
| `/premium` | Upgrade page |

## Lesson Format

Split layout: theory panel (40%) + Monaco Editor (60%).  
Code validated against test cases via Judge0 API.  
XP awarded on lesson completion. Streak increments daily.

## Monetization

**Free:** Lessons 1–10 of every course, streak tracking, XP.  
**Premium (~$8/mo):** Full access, projects, certificate, AI hints.

## Gamification (subtle, not dominant)

- XP: +10 per lesson, +50 per course completion
- Daily streak with coral fire icon
- Achievements as small toast popups
- No leaderboard in MVP

## Data Models (summary)

```
User         id, email, passwordHash, role, createdAt
Course       id, slug, title, language, isPremium, description
Lesson       id, courseId, order, title, theory, starterCode, testCases
UserProgress id, userId, lessonId, completed, xpEarned, completedAt
UserStreak   id, userId, currentStreak, longestStreak, lastActivityDate
Achievement  id, userId, type, unlockedAt
Subscription id, userId, stripeId, status, expiresAt
```
