import { FastifyInstance } from 'fastify'
import { courseService } from '../services/courseService'
import { authenticate } from '../middleware/authenticate'

export async function lessonsRoutes(app: FastifyInstance) {
  app.get('/:id', { preHandler: authenticate }, async (req, reply) => {
    const { id } = req.params as { id: string }
    const lesson = await courseService.getLessonById(id)
    if (!lesson) return reply.status(404).send({ error: 'Lesson not found', statusCode: 404 })

    // Gate premium content
    if (lesson.isPremium && req.user.role === 'FREE') {
      return reply.status(403).send({ error: 'Premium required', statusCode: 403 })
    }

    return reply.send({ data: lesson })
  })
}
