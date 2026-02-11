import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import prisma from '@/lib/prisma';
import { getEffectiveSubscription } from '@/lib/subscription/getSubscription';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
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

    const effectiveSubscription = getEffectiveSubscription(user.subscription);

    return NextResponse.json({
      plan: effectiveSubscription.plan,
      status: effectiveSubscription.status,
      isTrialing: effectiveSubscription.isTrialing,
      trialDaysRemaining: effectiveSubscription.trialDaysRemaining,
      trialEnd: effectiveSubscription.trialEnd?.toISOString() || null,
      currentPeriodEnd: effectiveSubscription.currentPeriodEnd?.toISOString() || null,
      cancelAtPeriodEnd: effectiveSubscription.cancelAtPeriodEnd,
      hasStripeSubscription: !!user.subscription?.stripeSubscriptionId,
    });
  } catch (error) {
    console.error('🔴 [Subscription] Error fetching subscription:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération de l\'abonnement' },
      { status: 500 }
    );
  }
}
