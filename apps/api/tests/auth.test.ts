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
    await app.inject({ method: 'POST', url: '/auth/register', payload: { email, password: 'Abcd1234' } })
    const res = await app.inject({ method: 'POST', url: '/auth/register', payload: { email, password: 'Abcd1234' } })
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
