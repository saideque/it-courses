import { FastifyInstance } from 'fastify'
import { courseService } from '../services/courseService'

export async function coursesRoutes(app: FastifyInstance) {
  app.get('/', async (req, reply) => {
    // optional auth — enriches cards with the user's per-course progress
    let userId: string | undefined
    try {
      await req.jwtVerify()
      userId = req.user.userId
    } catch { /* unauthenticated — fine */ }

    const courses = await courseService.listCourses(userId)
    return reply.send({ data: courses })
  })

  app.get('/:slug', async (req, reply) => {
    const { slug } = req.params as { slug: string }
    // optional auth — enriches lessons with user progress
    let userId: string | undefined
    try {
      await req.jwtVerify()
      userId = req.user.userId
    } catch { /* unauthenticated — fine */ }

    const course = await courseService.getCourseBySlug(slug, userId)
    if (!course) return reply.status(404).send({ error: 'Course not found', statusCode: 404 })
    return reply.send({ data: course })
  })
}
