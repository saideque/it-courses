import { FastifyInstance } from 'fastify'
import Redis from 'ioredis'

declare module 'fastify' {
  interface FastifyInstance {
    redis: Redis | null
  }
}

/**
 * Connect ioredis and expose it as `app.redis`. If REDIS_URL is missing the
 * decorator is set to null so dependent plugins (rate-limit) can fall back to
 * an in-memory store instead of crashing.
 *
 * connectTimeout/maxRetriesPerRequest are kept low so a Redis hiccup degrades
 * gracefully (a slow limiter) rather than hanging every request.
 */
export async function registerRedis(app: FastifyInstance) {
  const url = process.env.REDIS_URL

  if (!url) {
    app.log.warn('REDIS_URL not set — Redis features disabled (in-memory fallback)')
    app.decorate('redis', null)
    return
  }

  const redis = new Redis(url, {
    connectTimeout: 1000,
    maxRetriesPerRequest: 1,
    // Back off reconnects (200ms → 2s max) so a bad URL doesn't spam the logs.
    retryStrategy: (times) => Math.min(times * 200, 2000),
    // rediss:// in the URL enables TLS automatically (Upstash, etc.)
  })

  redis.on('error', (err) => {
    app.log.error({ err }, 'Redis connection error')
  })

  app.decorate('redis', redis)

  app.addHook('onClose', async () => {
    // quit() can reject if the connection is already broken — fall back to a
    // forced disconnect so shutdown/test teardown never hangs or throws.
    try {
      await redis.quit()
    } catch {
      redis.disconnect()
    }
  })
}
