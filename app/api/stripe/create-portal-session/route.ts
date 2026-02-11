import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { stripe } from '@/lib/stripe';
import prisma from '@/lib/prisma';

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

    // Vérifier que l'utilisateur a un customer ID Stripe
    if (!user.subscription?.stripeCustomerId) {
      return NextResponse.json(
        { error: 'Aucun abonnement Stripe trouvé. Souscrivez d\'abord à un plan.' },
        { status: 400 }
      );
    }

    // Créer la session du portail client
    const portalSession = await stripe.billingPortal.sessions.create({
      customer: user.subscription.stripeCustomerId,
      return_url: `${process.env.NEXTAUTH_URL}/account`,
    });

    console.log(`✅ [Portal] Session created for user ${user.id}`);

    return NextResponse.json({ portalUrl: portalSession.url });
  } catch (error) {
    console.error('🔴 [Portal] Error creating portal session:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la création de la session du portail' },
      { status: 500 }
    );
  }
}
