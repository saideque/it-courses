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

async function registerUser() {
  const res = await app.inject({
    method: 'POST',
    url: '/auth/register',
    payload: { email: `refresh+${Date.now()}+${Math.random()}@example.com`, password: 'Password123!' },
  })
  return res.json().data.refreshToken as string
}

const refresh = (token: string) =>
  app.inject({ method: 'POST', url: '/auth/refresh', payload: { refreshToken: token } })

describe('refresh token rotation', () => {
  it('rotates a valid token and returns a new pair', async () => {
    const rt1 = await registerUser()
    const res = await refresh(rt1)
    expect(res.statusCode).toBe(200)
    const body = res.json().data
    expect(body.refreshToken).toBeTruthy()
    expect(body.refreshToken).not.toBe(rt1)
    expect(body.accessToken).toBeTruthy()
  })

  it('rejects an unknown/garbage token', async () => {
    const res = await refresh('not-a-real-token')
    expect(res.statusCode).toBe(401)
  })
})

describe('refresh token reuse detection', () => {
  it('revokes the whole family when a rotated token is reused', async () => {
    const rt1 = await registerUser()

    // Legit rotation: rt1 -> rt2
    const rotated = await refresh(rt1)
    expect(rotated.statusCode).toBe(200)
    const rt2 = rotated.json().data.refreshToken as string

    // Attacker replays the already-used rt1 → reuse detected.
    const reuse = await refresh(rt1)
    expect(reuse.statusCode).toBe(401)

    // The family is now revoked, so even the "good" rt2 no longer works.
    const afterRevoke = await refresh(rt2)
    expect(afterRevoke.statusCode).toBe(401)
  })
})
