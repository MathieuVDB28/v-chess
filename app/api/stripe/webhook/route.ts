import { NextRequest, NextResponse } from 'next/server';
import { headers } from 'next/headers';
import Stripe from 'stripe';
import { stripe } from '@/lib/stripe';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const body = await req.text();
  const headersList = await headers();
  const signature = headersList.get('stripe-signature');

  if (!signature) {
    console.error('🔴 [Stripe Webhook] Missing stripe-signature header');
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error('🔴 [Stripe Webhook] Signature verification failed:', err);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  console.log(`📬 [Stripe Webhook] Received event: ${event.type}`);

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        await handleCheckoutCompleted(session);
        break;
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionUpdated(subscription);
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionDeleted(subscription);
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        await handlePaymentFailed(invoice);
        break;
      }

      default:
        console.log(`📬 [Stripe Webhook] Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('🔴 [Stripe Webhook] Error processing event:', error);
    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 });
  }
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  const userId = session.metadata?.userId;
  const customerId = session.customer as string;
  const subscriptionId = session.subscription as string;

  if (!userId) {
    console.error('🔴 [Stripe Webhook] No userId in checkout session metadata');
    return;
  }

  // Récupérer les détails de la subscription Stripe
  const stripeSubscription = await stripe.subscriptions.retrieve(subscriptionId) as Stripe.Subscription;
  const priceId = stripeSubscription.items.data[0]?.price.id;

  // Déterminer le plan basé sur le price ID
  let plan = 'pro';
  if (priceId === process.env.STRIPE_ULTIMATE_MONTHLY_PRICE_ID) {
    plan = 'ultimate';
  }

  // Mettre à jour la subscription dans la base de données
  await prisma.subscription.upsert({
    where: { userId },
    update: {
      plan,
      status: stripeSubscription.status,
      stripeCustomerId: customerId,
      stripeSubscriptionId: subscriptionId,
      stripePriceId: priceId,
      currentPeriodStart: new Date((stripeSubscription as any).current_period_start * 1000),
      currentPeriodEnd: new Date((stripeSubscription as any).current_period_end * 1000),
      cancelAtPeriodEnd: stripeSubscription.cancel_at_period_end,
      trialEnd: null, // Le trial est terminé
    },
    create: {
      userId,
      plan,
      status: stripeSubscription.status,
      stripeCustomerId: customerId,
      stripeSubscriptionId: subscriptionId,
      stripePriceId: priceId,
      currentPeriodStart: new Date((stripeSubscription as any).current_period_start * 1000),
      currentPeriodEnd: new Date((stripeSubscription as any).current_period_end * 1000),
      cancelAtPeriodEnd: stripeSubscription.cancel_at_period_end,
    },
  });

  console.log(`✅ [Stripe Webhook] Subscription activated for user ${userId} - Plan: ${plan}`);
}

async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  const stripeSubscriptionId = subscription.id;
  const priceId = subscription.items.data[0]?.price.id;

  // Trouver l'abonnement par stripeSubscriptionId
  const existingSubscription = await prisma.subscription.findFirst({
    where: { stripeSubscriptionId },
  });

  if (!existingSubscription) {
    console.log(`📬 [Stripe Webhook] No subscription found for stripeSubscriptionId: ${stripeSubscriptionId}`);
    return;
  }

  // Déterminer le plan basé sur le price ID
  let plan = existingSubscription.plan;
  if (priceId === process.env.STRIPE_PRO_MONTHLY_PRICE_ID) {
    plan = 'pro';
  } else if (priceId === process.env.STRIPE_ULTIMATE_MONTHLY_PRICE_ID) {
    plan = 'ultimate';
  }

  await prisma.subscription.update({
    where: { id: existingSubscription.id },
    data: {
      plan,
      status: subscription.status,
      stripePriceId: priceId,
      currentPeriodStart: new Date((subscription as any).current_period_start * 1000),
      currentPeriodEnd: new Date((subscription as any).current_period_end * 1000),
      cancelAtPeriodEnd: subscription.cancel_at_period_end,
    },
  });

  console.log(`✅ [Stripe Webhook] Subscription updated - Status: ${subscription.status}, Plan: ${plan}`);
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  const stripeSubscriptionId = subscription.id;

  // Trouver l'abonnement par stripeSubscriptionId
  const existingSubscription = await prisma.subscription.findFirst({
    where: { stripeSubscriptionId },
  });

  if (!existingSubscription) {
    console.log(`📬 [Stripe Webhook] No subscription found for stripeSubscriptionId: ${stripeSubscriptionId}`);
    return;
  }

  // Remettre l'utilisateur sur le plan gratuit
  await prisma.subscription.update({
    where: { id: existingSubscription.id },
    data: {
      plan: 'free',
      status: 'canceled',
      stripeSubscriptionId: null,
      stripePriceId: null,
      currentPeriodStart: null,
      currentPeriodEnd: null,
      cancelAtPeriodEnd: false,
    },
  });

  console.log(`✅ [Stripe Webhook] Subscription canceled - User reverted to free plan`);
}

async function handlePaymentFailed(invoice: Stripe.Invoice) {
  const subscriptionId = (invoice as any).subscription as string;

  if (!subscriptionId) return;

  const existingSubscription = await prisma.subscription.findFirst({
    where: { stripeSubscriptionId: subscriptionId },
  });

  if (!existingSubscription) return;

  await prisma.subscription.update({
    where: { id: existingSubscription.id },
    data: {
      status: 'past_due',
    },
  });

  console.log(`⚠️ [Stripe Webhook] Payment failed - Subscription set to past_due`);
}
