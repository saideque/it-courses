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
