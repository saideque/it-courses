import { FastifyInstance } from 'fastify'
import helmet from '@fastify/helmet'
import rateLimit from '@fastify/rate-limit'

/**
 * Security headers (helmet) + a global rate limiter. The limiter uses Redis
 * when available so counters survive restarts and are shared across instances;
 * otherwise it falls back to Fastify's in-memory store.
 *
 * Per-route overrides are set via `config.rateLimit` (see auth routes for the
 * stricter login/register limit).
 */
export async function registerSecurity(app: FastifyInstance) {
  await app.register(helmet, {
    // The API serves JSON only; relax CSP so it doesn't interfere with clients.
    contentSecurityPolicy: false,
  })

  await app.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute',
    redis: app.redis ?? undefined,
    nameSpace: 'it-courses-rl:',
    // If Redis is down/misconfigured, allow the request instead of 500-ing the
    // whole API. The limiter degrades to "no limit" rather than taking us out.
    skipOnError: true,
    errorResponseBuilder: (_req, ctx) => ({
      statusCode: 429,
      error: 'Too Many Requests',
      message: `Слишком много запросов. Повторите через ${Math.ceil(ctx.ttl / 1000)} с.`,
    }),
  })
}
