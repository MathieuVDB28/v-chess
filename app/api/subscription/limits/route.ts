import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import prisma from '@/lib/prisma';
import { getEffectiveSubscription } from '@/lib/subscription/getSubscription';
import { getUserUsage } from '@/lib/subscription/checkLimits';
import { PLAN_LIMITS } from '@/lib/plans';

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
    const usage = await getUserUsage(user.id);
    const limits = PLAN_LIMITS[effectiveSubscription.plan];

    return NextResponse.json({
      plan: effectiveSubscription.plan,
      limits: {
        maxGoals: limits.maxGoals,
        historyMonths: limits.historyMonths,
        aiAnalysesPerMonth: limits.aiAnalysesPerMonth,
        pdfReportsPerQuarter: limits.pdfReportsPerQuarter,
      },
      usage: {
        goalsCount: usage.goalsCount,
        aiAnalysesUsed: usage.aiAnalysesUsed,
        pdfReportsUsed: usage.pdfReportsUsed,
      },
      isTrialing: effectiveSubscription.isTrialing,
      trialDaysRemaining: effectiveSubscription.trialDaysRemaining,
    });
  } catch (error) {
    console.error('🔴 [Subscription Limits] Error fetching limits:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des limites' },
      { status: 500 }
    );
  }
}
