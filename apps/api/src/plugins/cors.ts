import fastifyCors from '@fastify/cors'
import { FastifyInstance } from 'fastify'

export async function registerCors(app: FastifyInstance) {
  await app.register(fastifyCors, {
    origin: process.env.CORS_ORIGIN ?? 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  })
}
