import fastifyJwt from '@fastify/jwt'
import { FastifyInstance } from 'fastify'

export async function registerJwt(app: FastifyInstance) {
  await app.register(fastifyJwt, {
    secret: {
      private: process.env.JWT_ACCESS_SECRET!,
      public: process.env.JWT_ACCESS_SECRET!,
    },
  })

  // Helper decorators so routes can call app.signAccess(payload)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  app.decorate('signAccess', (payload: any) =>
    app.jwt.sign(payload, { expiresIn: process.env.JWT_ACCESS_EXPIRES_IN ?? '15m' } as any)
  )

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  app.decorate('signRefresh', (payload: any) =>
    (app.jwt as any).sign(payload, {
      secret: process.env.JWT_REFRESH_SECRET!,
      expiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? '7d',
    })
  )

  app.decorate('verifyRefresh', (token: string): { userId: string } =>
    (app.jwt as any).verify(token, { secret: process.env.JWT_REFRESH_SECRET! })
  )
}

// Augment Fastify types
declare module 'fastify' {
  interface FastifyInstance {
    signAccess(payload: object): string
    signRefresh(payload: object): string
    verifyRefresh(token: string): { userId: string }
  }
}
