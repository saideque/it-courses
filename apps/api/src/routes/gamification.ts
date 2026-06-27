import { FastifyInstance } from 'fastify'
import { gamificationService } from '../services/gamificationService'
import { authenticate } from '../middleware/authenticate'

export async function gamificationRoutes(app: FastifyInstance) {
  app.get('/stats', { preHandler: authenticate }, async (req, reply) => {
    const stats = await gamificationService.getUserStats(req.user.userId)
    return reply.send({ data: stats })
  })
}
