import { FastifyInstance } from 'fastify'
import { billingService } from '../services/billingService'
import { authenticate } from '../middleware/authenticate'

export async function billingRoutes(app: FastifyInstance) {
  // Stripe verifies the webhook against the raw bytes, so parse application/json
  // as a Buffer for this plugin's routes (checkout reads no body).
  app.addContentTypeParser('application/json', { parseAs: 'buffer' }, (_req, body, done) => {
    done(null, body)
  })

  app.post('/checkout', { preHandler: authenticate }, async (req, reply) => {
    if (!billingService.isConfigured()) {
      return reply.status(503).send({ error: 'Оплата временно недоступна', statusCode: 503 })
    }
    try {
      const url = await billingService.createCheckout(req.user.userId)
      return reply.send({ data: { url } })
    } catch (err) {
      app.log.error({ err }, 'Stripe checkout failed')
      return reply.status(502).send({ error: 'Не удалось создать сессию оплаты', statusCode: 502 })
    }
  })

  app.post('/webhook', async (req, reply) => {
    const signature = req.headers['stripe-signature'] as string | undefined
    if (!signature) return reply.status(400).send({ error: 'Missing signature', statusCode: 400 })

    let event
    try {
      event = billingService.constructEvent(req.body as Buffer, signature)
    } catch (err) {
      app.log.error({ err }, 'Stripe webhook signature verification failed')
      return reply.status(400).send({ error: 'Invalid signature', statusCode: 400 })
    }

    await billingService.handleEvent(event)
    return reply.send({ received: true })
  })
}
