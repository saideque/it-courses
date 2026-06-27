import { FastifyInstance } from 'fastify'
import { codeService } from '../services/codeService'
import { progressService } from '../services/progressService'
import { gamificationService } from '../services/gamificationService'
import { authenticate } from '../middleware/authenticate'

export async function codeRoutes(app: FastifyInstance) {
  app.post('/submit', { preHandler: authenticate }, async (req, reply) => {
    const { lessonId, code, language } = req.body as { lessonId?: string; code?: string; language?: string }
    if (!lessonId || !code || !language) {
      return reply.status(400).send({ error: 'lessonId, code and language required', statusCode: 400 })
    }

    try {
      const result = await codeService.submit(lessonId, code, language)

      if (result.passed) {
        await progressService.markLessonComplete(req.user.userId, lessonId)
        await gamificationService.updateStreak(req.user.userId)
        await gamificationService.checkAndUnlock(req.user.userId)
      }

      return reply.send({ data: result })
    } catch (err: any) {
      if (err.message === 'LESSON_NOT_FOUND') return reply.status(404).send({ error: 'Lesson not found', statusCode: 404 })
      throw err
    }
  })
}
