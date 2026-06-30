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
