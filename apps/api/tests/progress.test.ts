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
    payload: { email: `progress+${Date.now()}@example.com`, password: 'Password123!' },
  })
  token = reg.json().data.accessToken

  // First free lesson of the JavaScript course.
  const course = await app.inject({ method: 'GET', url: '/courses/javascript' })
  lessonId = course.json().data.lessons[0].id
})

afterAll(async () => {
  await app.close()
})

const auth = () => ({ authorization: `Bearer ${token}` })

describe('POST /progress/complete', () => {
  it('awards XP the first time a lesson is completed', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/progress/complete',
      headers: auth(),
      payload: { lessonId },
    })
    expect(res.statusCode).toBe(200)
    const body = res.json().data
    expect(body.xpEarned).toBeGreaterThan(0)
    expect(body.alreadyCompleted).toBe(false)
  })

  it('is idempotent — no extra XP on repeat completion', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/progress/complete',
      headers: auth(),
      payload: { lessonId },
    })
    expect(res.statusCode).toBe(200)
    const body = res.json().data
    expect(body.xpEarned).toBe(0)
    expect(body.alreadyCompleted).toBe(true)
  })

  it('returns 404 for an unknown lesson', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/progress/complete',
      headers: auth(),
      payload: { lessonId: 'does-not-exist' },
    })
    expect(res.statusCode).toBe(404)
  })

  it('requires authentication', async () => {
    const res = await app.inject({ method: 'POST', url: '/progress/complete', payload: { lessonId } })
    expect(res.statusCode).toBe(401)
  })
})

describe('GET /progress', () => {
  it('reflects the completed lesson and accumulated XP', async () => {
    const res = await app.inject({ method: 'GET', url: '/progress', headers: auth() })
    expect(res.statusCode).toBe(200)
    const body = res.json().data
    expect(body.completedLessons).toBeGreaterThanOrEqual(1)
    expect(body.totalXp).toBeGreaterThan(0)
  })
})
