import Fastify, { FastifyInstance } from 'fastify'
import { registerCors } from './plugins/cors'
import { registerJwt } from './plugins/jwt'
import { registerRedis } from './plugins/redis'
import { registerSecurity } from './plugins/security'
import { authRoutes } from './routes/auth'
import { coursesRoutes } from './routes/courses'
import { lessonsRoutes } from './routes/lessons'
import { progressRoutes } from './routes/progress'
import { gamificationRoutes } from './routes/gamification'
import { codeRoutes } from './routes/code'
import { billingRoutes } from './routes/billing'
import { prisma } from './lib/prisma'

export async function buildApp(): Promise<FastifyInstance> {
  const app = Fastify({
    logger: process.env.NODE_ENV === 'development',
  })

  await registerCors(app)
  await registerRedis(app)
  await registerSecurity(app)
  await registerJwt(app)

  app.register(authRoutes, { prefix: '/auth' })
  app.register(coursesRoutes, { prefix: '/courses' })
  app.register(lessonsRoutes, { prefix: '/lessons' })
  app.register(progressRoutes, { prefix: '/progress' })
  app.register(gamificationRoutes, { prefix: '/me' })
  app.register(codeRoutes, { prefix: '/code' })
  app.register(billingRoutes, { prefix: '/billing' })

  app.get('/health', async () => ({ status: 'ok' }))

  // Close the Prisma connection pool on graceful shutdown / test teardown.
  app.addHook('onClose', async () => {
    await prisma.$disconnect()
  })

  return app
}
