import Stripe from 'stripe'
import { prisma } from '../lib/prisma'

// Stripe is optional: without a key the app still runs, /billing/checkout just
// returns 503. This keeps local dev working before keys are configured.
const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null
const APP_URL = process.env.APP_URL ?? 'http://localhost:3000'

export const billingService = {
  isConfigured(): boolean {
    return stripe !== null && !!process.env.STRIPE_PRICE_ID
  },

  /** Create a Checkout Session for a PREMIUM subscription and return its URL. */
  async createCheckout(userId: string): Promise<string> {
    if (!stripe) throw new Error('STRIPE_NOT_CONFIGURED')

    const user = await prisma.user.findUnique({ where: { id: userId } })
    if (!user) throw new Error('USER_NOT_FOUND')

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      customer_email: user.email,
      line_items: [{ price: process.env.STRIPE_PRICE_ID!, quantity: 1 }],
      success_url: `${APP_URL}/dashboard?upgraded=1`,
      cancel_url: `${APP_URL}/premium?canceled=1`,
      metadata: { userId },
      subscription_data: { metadata: { userId } },
    })

    if (!session.url) throw new Error('NO_CHECKOUT_URL')
    return session.url
  },

  /** Verify and parse a webhook payload (throws on bad signature). */
  constructEvent(payload: Buffer, signature: string): Stripe.Event {
    if (!stripe) throw new Error('STRIPE_NOT_CONFIGURED')
    return stripe.webhooks.constructEvent(payload, signature, process.env.STRIPE_WEBHOOK_SECRET!)
  },

  async handleEvent(event: Stripe.Event): Promise<void> {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        const userId = session.metadata?.userId
        if (userId) await activate(userId, (session.subscription as string) ?? null)
        break
      }
      case 'customer.subscription.deleted': {
        const sub = event.data.object as Stripe.Subscription
        const userId = sub.metadata?.userId
        if (userId) await deactivate(userId)
        break
      }
    }
  },
}

async function activate(userId: string, stripeId: string | null) {
  await prisma.$transaction([
    prisma.user.update({ where: { id: userId }, data: { role: 'PREMIUM' } }),
    prisma.subscription.upsert({
      where: { userId },
      update: { status: 'active', stripeId: stripeId ?? undefined },
      create: { userId, status: 'active', stripeId: stripeId ?? undefined },
    }),
  ])
}

async function deactivate(userId: string) {
  await prisma.$transaction([
    prisma.user.update({ where: { id: userId }, data: { role: 'FREE' } }),
    prisma.subscription.updateMany({ where: { userId }, data: { status: 'canceled' } }),
  ])
}
