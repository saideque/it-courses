import { FastifyInstance } from 'fastify'
import { codeService } from '../services/codeService'
import { pistonService } from '../services/pistonService'
import { progressService } from '../services/progressService'
import { gamificationService } from '../services/gamificationService'
import { authenticate } from '../middleware/authenticate'

const MAX_CODE_LENGTH = 50_000

// Code execution is expensive; cap it tighter than the global limiter.
const runRateLimit = { config: { rateLimit: { max: 20, timeWindow: '1 minute' } } }

export async function codeRoutes(app: FastifyInstance) {
  // Raw execution for non-browser languages (Python/Java/C++/SQL/…).
  // The lesson page grades the output client-side against test cases.
  app.post('/run', { preHandler: authenticate, ...runRateLimit }, async (req, reply) => {
    const { code, language, stdin } = req.body as {
      code?: string
      language?: string
      stdin?: string
    }
    if (!code || !language) {
      return reply.status(400).send({ error: 'code and language required', statusCode: 400 })
    }
    if (code.length > MAX_CODE_LENGTH) {
      return reply.status(413).send({ error: 'Код слишком большой', statusCode: 413 })
    }

    try {
      const result = await pistonService.execute({ code, language, stdin })
      return reply.send({ data: result })
    } catch (err: any) {
      if (typeof err.message === 'string' && err.message.startsWith('PISTON_LANG_UNAVAILABLE')) {
        return reply.status(400).send({
          error: `Язык «${language}» не установлен в Piston`,
          statusCode: 400,
        })
      }
      app.log.error({ err }, 'Piston execute failed')
      return reply.status(502).send({ error: 'Code execution service unavailable', statusCode: 502 })
    }
  })

  app.post('/submit', { preHandler: authenticate }, async (req, reply) => {
    const { lessonId, code, language } = req.body as { lessonId?: string; code?: string; language?: string }
    if (!lessonId || !code || !language) {
      return reply.status(400).send({ error: 'lessonId, code and language required', statusCode: 400 })
    }

    try {
      const result = await codeService.submit(lessonId, code, language)

      if (result.passed) {
        await progressService.markLessonComplete(req.user.userId, lessonId, req.user.role)
        await gamificationService.updateStreak(req.user.userId)
        await gamificationService.checkAndUnlock(req.user.userId)
      }

      return reply.send({ data: result })
    } catch (err: any) {
      if (err.message === 'LESSON_NOT_FOUND') return reply.status(404).send({ error: 'Lesson not found', statusCode: 404 })
      if (err.message === 'PREMIUM_REQUIRED') return reply.status(403).send({ error: 'Premium required', statusCode: 403 })
      throw err
    }
  })
}
