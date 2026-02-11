import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { stripe } from '@/lib/stripe';
import prisma from '@/lib/prisma';
import { STRIPE_PRICE_IDS } from '@/lib/plans';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { subscription: true },
    });

    if (!user) {
      return NextResponse.json({ error: 'Utilisateur non trouvé' }, { status: 404 });
    }

    const body = await req.json();
    const { priceId } = body;

    // Valider le priceId
    if (!priceId || ![STRIPE_PRICE_IDS.pro, STRIPE_PRICE_IDS.ultimate].includes(priceId)) {
      return NextResponse.json({ error: 'Price ID invalide' }, { status: 400 });
    }

    // Vérifier si l'utilisateur a déjà un abonnement actif
    if (user.subscription?.status === 'active' && user.subscription.stripeSubscriptionId) {
      return NextResponse.json(
        { error: 'Vous avez déjà un abonnement actif. Utilisez le portail client pour modifier votre abonnement.' },
        { status: 400 }
      );
    }

    // Créer ou récupérer le customer Stripe
    let customerId = user.subscription?.stripeCustomerId;

    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: {
          userId: user.id,
        },
      });
      customerId = customer.id;

      // Sauvegarder le customerId
      if (user.subscription) {
        await prisma.subscription.update({
          where: { userId: user.id },
          data: { stripeCustomerId: customerId },
        });
      }
    }

    // Créer la session de checkout
    const checkoutSession = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url: `${process.env.NEXTAUTH_URL}/account?success=true`,
      cancel_url: `${process.env.NEXTAUTH_URL}/pricing?canceled=true`,
      metadata: {
        userId: user.id,
      },
      subscription_data: {
        metadata: {
          userId: user.id,
        },
      },
      allow_promotion_codes: true,
      billing_address_collection: 'auto',
      locale: 'fr',
    });

    console.log(`✅ [Checkout] Session created for user ${user.id}`);

    return NextResponse.json({ sessionUrl: checkoutSession.url });
  } catch (error) {
    console.error('🔴 [Checkout] Error creating checkout session:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la création de la session de paiement' },
      { status: 500 }
    );
  }
}
