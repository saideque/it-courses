import { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { authService } from '../services/authService'
import { authenticate } from '../middleware/authenticate'
import { sendMail } from '../lib/mailer'
import { passwordSchema } from '../lib/validation'

const APP_URL = process.env.APP_URL ?? 'http://localhost:3000'
const resetSchema = z.object({ token: z.string().min(1), newPassword: passwordSchema })

// Registration enforces password strength; login only needs a non-empty value
// (don't lock out users whose password predates a stricter rule).
const registerSchema = z.object({ email: z.string().email(), password: passwordSchema })
const loginSchema = z.object({ email: z.string().email(), password: z.string().min(1).max(72) })

const REFRESH_EXPIRES_MS = 7 * 24 * 60 * 60 * 1000

// Tighter limit on credential endpoints to slow brute-force attempts.
const authRateLimit = {
  config: { rateLimit: { max: 10, timeWindow: '1 minute' } },
}

export async function authRoutes(app: FastifyInstance) {
  app.post('/register', authRateLimit, async (req, reply) => {
    const parsed = registerSchema.safeParse(req.body)
    if (!parsed.success) return reply.status(400).send({ error: 'Пароль должен быть не короче 8 символов', statusCode: 400 })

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
    const parsed = loginSchema.safeParse(req.body)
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

    let payload: { userId: string }
    try {
      payload = app.verifyRefresh(refreshToken)
    } catch {
      return reply.status(401).send({ error: 'Invalid token', statusCode: 401 })
    }

    try {
      // Re-issue with the full payload so role/email survive a refresh
      // (otherwise premium gating would see role=undefined).
      const user = await authService.getById(payload.userId)
      if (!user) return reply.status(401).send({ error: 'Invalid token', statusCode: 401 })

      const newAccessToken = app.signAccess({ userId: user.id, email: user.email, role: user.role })
      const newRefreshToken = app.signRefresh({ userId: user.id })
      // Rotation runs reuse detection and revokes the family on token theft.
      await authService.rotateRefreshToken(refreshToken, newRefreshToken, new Date(Date.now() + REFRESH_EXPIRES_MS))

      return reply.send({ data: { accessToken: newAccessToken, refreshToken: newRefreshToken } })
    } catch (err: any) {
      if (err.message === 'TOKEN_REUSE') {
        return reply.status(401).send({
          error: 'Сессия отозвана: обнаружено повторное использование токена. Войдите заново.',
          statusCode: 401,
        })
      }
      return reply.status(401).send({ error: 'Invalid token', statusCode: 401 })
    }
  })

  app.post('/logout', { preHandler: authenticate }, async (req, reply) => {
    const { refreshToken } = req.body as { refreshToken?: string }
    if (refreshToken) await authService.revokeRefreshToken(refreshToken)
    return reply.send({ data: { ok: true } })
  })

  app.post('/forgot', authRateLimit, async (req, reply) => {
    const { email } = req.body as { email?: string }
    if (!email) return reply.status(400).send({ error: 'Email required', statusCode: 400 })

    const token = await authService.createPasswordReset(email)
    if (token) {
      const url = `${APP_URL}/auth/reset-password?token=${token}`
      await sendMail({
        to: email,
        subject: 'Сброс пароля — CodeHive',
        html: `<p>Вы запросили сброс пароля. Ссылка действует 1 час:</p><p><a href="${url}">${url}</a></p><p>Если вы этого не делали — просто проигнорируйте письмо.</p>`,
      }).catch((err) => app.log.error({ err }, 'reset email failed'))
    }

    // Always 200 so we don't reveal whether the email is registered.
    return reply.send({ data: { ok: true } })
  })

  app.post('/reset', authRateLimit, async (req, reply) => {
    const parsed = resetSchema.safeParse(req.body)
    if (!parsed.success) return reply.status(400).send({ error: 'Пароль должен быть не короче 6 символов', statusCode: 400 })

    try {
      await authService.resetPassword(parsed.data.token, parsed.data.newPassword)
      return reply.send({ data: { ok: true } })
    } catch {
      return reply.status(400).send({ error: 'Ссылка недействительна или истекла', statusCode: 400 })
    }
  })
}
