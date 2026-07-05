import { FastifyInstance } from 'fastify'
import { progressService } from '../services/progressService'
import { gamificationService } from '../services/gamificationService'
import { authenticate } from '../middleware/authenticate'

export async function progressRoutes(app: FastifyInstance) {
  app.get('/', { preHandler: authenticate }, async (req, reply) => {
    const result = await progressService.getUserProgress(req.user.userId)
    return reply.send({ data: result })
  })

  app.post('/complete', { preHandler: authenticate }, async (req, reply) => {
    const { lessonId } = req.body as { lessonId?: string }
    if (!lessonId) return reply.status(400).send({ error: 'lessonId required', statusCode: 400 })

    try {
      const result = await progressService.markLessonComplete(req.user.userId, lessonId, req.user.role)
      // Update the streak first so streak-based achievements see today's value.
      await gamificationService.updateStreak(req.user.userId)
      const unlockedAchievements = await gamificationService.checkAndUnlock(req.user.userId)

      return reply.send({ data: { ...result, unlockedAchievements } })
    } catch (err: any) {
      if (err.message === 'LESSON_NOT_FOUND') return reply.status(404).send({ error: 'Lesson not found', statusCode: 404 })
      if (err.message === 'PREMIUM_REQUIRED') return reply.status(403).send({ error: 'Premium required', statusCode: 403 })
      throw err
    }
  })
}
