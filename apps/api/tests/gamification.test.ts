import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { buildApp } from '../src/app'
import { FastifyInstance } from 'fastify'

let app: FastifyInstance
let token: string
let lessonId: string

beforeAll(async () => {
  app = await buildApp()
  await app.ready()

  const reg = await app.inject({
    method: 'POST',
    url: '/auth/register',
    payload: { email: `gamify+${Date.now()}@example.com`, password: 'Password123!' },
  })
  token = reg.json().data.accessToken

  const course = await app.inject({ method: 'GET', url: '/courses/javascript' })
  lessonId = course.json().data.lessons[0].id
})

afterAll(async () => {
  await app.close()
})

const auth = () => ({ authorization: `Bearer ${token}` })

describe('achievements', () => {
  it('unlocks FIRST_LESSON after completing the first lesson', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/progress/complete',
      headers: auth(),
      payload: { lessonId },
    })
    expect(res.statusCode).toBe(200)
    expect(res.json().data.unlockedAchievements).toContain('FIRST_LESSON')
  })

  it('does not unlock the same achievement twice', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/progress/complete',
      headers: auth(),
      payload: { lessonId },
    })
    expect(res.json().data.unlockedAchievements).not.toContain('FIRST_LESSON')
  })
})

describe('GET /me/stats', () => {
  it('returns aggregated stats with the unlocked achievement', async () => {
    const res = await app.inject({ method: 'GET', url: '/me/stats', headers: auth() })
    expect(res.statusCode).toBe(200)
    const stats = res.json().data
    expect(stats.completedLessons).toBeGreaterThanOrEqual(1)
    expect(stats.totalXp).toBeGreaterThan(0)
    expect(stats.achievements.some((a: { type: string }) => a.type === 'FIRST_LESSON')).toBe(true)
  })

  it('requires authentication', async () => {
    const res = await app.inject({ method: 'GET', url: '/me/stats' })
    expect(res.statusCode).toBe(401)
  })
})

describe('FIRST_COURSE achievement', () => {
  it('unlocks after every lesson of a course is completed', async () => {
    // Fresh user + a short free course (git has 3 free lessons).
    const reg = await app.inject({
      method: 'POST',
      url: '/auth/register',
      payload: { email: `firstcourse+${Date.now()}@example.com`, password: 'Password123!' },
    })
    const token = reg.json().data.accessToken
    const h = { authorization: `Bearer ${token}` }

    const course = await app.inject({ method: 'GET', url: '/courses/git' })
    const lessons = course.json().data.lessons as Array<{ id: string }>
    expect(lessons.length).toBeGreaterThan(0)

    let unlocked: string[] = []
    for (const l of lessons) {
      const res = await app.inject({ method: 'POST', url: '/progress/complete', headers: h, payload: { lessonId: l.id } })
      unlocked = res.json().data.unlockedAchievements
    }
    // The final completion should have unlocked FIRST_COURSE.
    const stats = await app.inject({ method: 'GET', url: '/me/stats', headers: h })
    expect(stats.json().data.achievements.some((a: { type: string }) => a.type === 'FIRST_COURSE')).toBe(true)
  })
})

describe('GET /me/continue', () => {
  it('lists started-but-unfinished courses with the next lesson', async () => {
    const reg = await app.inject({
      method: 'POST',
      url: '/auth/register',
      payload: { email: `continue+${Date.now()}@example.com`, password: 'Password123!' },
    })
    const h = { authorization: `Bearer ${reg.json().data.accessToken}` }

    // Complete only the first lesson of javascript → course is in progress.
    const course = await app.inject({ method: 'GET', url: '/courses/javascript' })
    const lessons = course.json().data.lessons as Array<{ id: string }>
    await app.inject({ method: 'POST', url: '/progress/complete', headers: h, payload: { lessonId: lessons[0].id } })

    const res = await app.inject({ method: 'GET', url: '/me/continue', headers: h })
    expect(res.statusCode).toBe(200)
    const items = res.json().data as Array<{ slug: string; nextLessonId: string; completed: number }>
    const js = items.find((i) => i.slug === 'javascript')
    expect(js).toBeTruthy()
    expect(js!.completed).toBe(1)
    expect(js!.nextLessonId).toBe(lessons[1].id)
  })
})
