import { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { gamificationService } from '../services/gamificationService'
import { authService } from '../services/authService'
import { progressService } from '../services/progressService'
import { authenticate } from '../middleware/authenticate'
import { passwordSchema, httpUrlSchema } from '../lib/validation'

const profileSchema = z.object({
  name: z.string().trim().max(60).nullish(),
  avatarUrl: httpUrlSchema.nullish().or(z.literal('')),
})

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: passwordSchema,
})

export async function gamificationRoutes(app: FastifyInstance) {
  app.get('/stats', { preHandler: authenticate }, async (req, reply) => {
    const stats = await gamificationService.getUserStats(req.user.userId)
    return reply.send({ data: stats })
  })

  app.get('/profile', { preHandler: authenticate }, async (req, reply) => {
    const user = await authService.getById(req.user.userId)
    if (!user) return reply.status(404).send({ error: 'User not found', statusCode: 404 })
    return reply.send({ data: user })
  })

  app.get('/continue', { preHandler: authenticate }, async (req, reply) => {
    const items = await progressService.getContinueLearning(req.user.userId)
    return reply.send({ data: items })
  })

  app.patch('/profile', { preHandler: authenticate }, async (req, reply) => {
    const parsed = profileSchema.safeParse(req.body)
    if (!parsed.success) return reply.status(400).send({ error: 'Validation error', statusCode: 400 })

    const { name, avatarUrl } = parsed.data
    const user = await authService.updateProfile(req.user.userId, {
      name: name === '' ? null : name ?? undefined,
      avatarUrl: avatarUrl === '' ? null : avatarUrl ?? undefined,
    })
    return reply.send({ data: user })
  })

  app.patch('/password', { preHandler: authenticate }, async (req, reply) => {
    const parsed = changePasswordSchema.safeParse(req.body)
    if (!parsed.success) return reply.status(400).send({ error: 'Пароль должен быть не короче 8 символов', statusCode: 400 })

    try {
      await authService.changePassword(req.user.userId, parsed.data.currentPassword, parsed.data.newPassword)
      return reply.send({ data: { ok: true } })
    } catch (err: any) {
      if (err.message === 'INVALID_CREDENTIALS') {
        return reply.status(401).send({ error: 'Текущий пароль неверный', statusCode: 401 })
      }
      throw err
    }
  })
}
