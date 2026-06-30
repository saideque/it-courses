import { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { authService } from '../services/authService'
import { authenticate } from '../middleware/authenticate'

const bodySchema = z.object({
  email: z.string().email(),
  password: z.string().min(6).max(72),
})

const REFRESH_EXPIRES_MS = 7 * 24 * 60 * 60 * 1000

// Tighter limit on credential endpoints to slow brute-force attempts.
const authRateLimit = {
  config: { rateLimit: { max: 10, timeWindow: '1 minute' } },
}

export async function authRoutes(app: FastifyInstance) {
  app.post('/register', authRateLimit, async (req, reply) => {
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

  app.post('/login', authRateLimit, async (req, reply) => {
    const parsed = bodySchema.safeParse(req.body)
    if (!parsed.success) return reply.status(400).send({ error: 'Validation error', statusCode: 400 })

    const { email, password } = parsed.data
    let user: { id: string; email: string; name: string | null; avatarUrl: string | null; role: string }
    try {
      user = await authService.login(email, password)
    } catch {
      return reply.status(401).send({ error: 'Invalid credentials', statusCode: 401 })
    }

    const accessToken = app.signAccess({ userId: user.id, email: user.email, role: user.role })
    const refreshToken = app.signRefresh({ userId: user.id })
    await authService.storeRefreshToken(user.id, refreshToken, new Date(Date.now() + REFRESH_EXPIRES_MS))
    return reply.send({ data: { accessToken, refreshToken, user } })
  })

  app.post('/refresh', async (req, reply) => {
    const { refreshToken } = req.body as { refreshToken?: string }
    if (!refreshToken) return reply.status(400).send({ error: 'Missing refresh token', statusCode: 400 })

    try {
      const payload = app.verifyRefresh(refreshToken)
      const valid = await authService.isRefreshTokenValid(refreshToken)
      if (!valid) return reply.status(401).send({ error: 'Invalid token', statusCode: 401 })

      // Re-issue with the full payload so role/email survive a refresh
      // (otherwise premium gating would see role=undefined).
      const user = await authService.getById(payload.userId)
      if (!user) return reply.status(401).send({ error: 'Invalid token', statusCode: 401 })

      const newAccessToken = app.signAccess({ userId: user.id, email: user.email, role: user.role })
      const newRefreshToken = app.signRefresh({ userId: user.id })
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
