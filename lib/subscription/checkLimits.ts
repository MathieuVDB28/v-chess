import prisma from '@/lib/prisma';
import { PLAN_LIMITS, PlanType } from '@/lib/plans';
import { FEATURES } from '@/lib/features';
import { getEffectivePlan } from './getSubscription';

export interface LimitCheckResult {
  allowed: boolean;
  reason?: string;
  limit?: number | null;
  current?: number;
  upgrade?: boolean;
}

/**
 * Vérifie si l'utilisateur peut créer un nouvel objectif
 */
export async function checkGoalLimit(userId: string): Promise<LimitCheckResult> {
  // Sans offre payante visible, personne ne doit rester bloqué par la limite du plan gratuit
  if (!FEATURES.billing) {
    return { allowed: true };
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      subscription: true,
      _count: {
        select: {
          goals: {
            where: { status: 'active' },
          },
        },
      },
    },
  });

  if (!user) {
    return { allowed: false, reason: 'Utilisateur non trouvé' };
  }

  const plan = getEffectivePlan(user.subscription);
  const limits = PLAN_LIMITS[plan];
  const currentGoals = user._count.goals;

  if (limits.maxGoals === null) {
    return { allowed: true };
  }

  if (currentGoals >= limits.maxGoals) {
    return {
      allowed: false,
      reason: `Vous avez atteint la limite de ${limits.maxGoals} objectifs actifs. Passez à PRO pour créer des objectifs illimités.`,
      limit: limits.maxGoals,
      current: currentGoals,
      upgrade: true,
    };
  }

  return {
    allowed: true,
    limit: limits.maxGoals,
    current: currentGoals,
  };
}

/**
 * Vérifie si l'utilisateur peut utiliser une analyse IA
 */
export async function checkAIAnalysisLimit(userId: string): Promise<LimitCheckResult> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      subscription: true,
      usageQuota: true,
    },
  });

  if (!user) {
    return { allowed: false, reason: 'Utilisateur non trouvé' };
  }

  const plan = getEffectivePlan(user.subscription);
  const limits = PLAN_LIMITS[plan];

  if (limits.aiAnalysesPerMonth === null) {
    return { allowed: true };
  }

  // Vérifier si le quota doit être réinitialisé (nouveau mois)
  let quota = user.usageQuota;
  if (quota) {
    const resetDate = new Date(quota.aiAnalysesReset);
    const now = new Date();

    // Si on est dans un nouveau mois, réinitialiser
    if (resetDate.getMonth() !== now.getMonth() || resetDate.getFullYear() !== now.getFullYear()) {
      quota = await prisma.usageQuota.update({
        where: { userId },
        data: {
          aiAnalysesUsed: 0,
          aiAnalysesReset: now,
        },
      });
    }
  } else {
    // Créer le quota s'il n'existe pas
    quota = await prisma.usageQuota.create({
      data: { userId },
    });
  }

  if (quota.aiAnalysesUsed >= limits.aiAnalysesPerMonth) {
    return {
      allowed: false,
      reason: `Vous avez utilisé vos ${limits.aiAnalysesPerMonth} analyses IA du mois. Passez à PRO pour des analyses illimitées.`,
      limit: limits.aiAnalysesPerMonth,
      current: quota.aiAnalysesUsed,
      upgrade: true,
    };
  }

  return {
    allowed: true,
    limit: limits.aiAnalysesPerMonth,
    current: quota.aiAnalysesUsed,
  };
}

/**
 * Incrémente le compteur d'analyses IA utilisées
 */
export async function incrementAIAnalysisUsage(userId: string): Promise<void> {
  await prisma.usageQuota.upsert({
    where: { userId },
    update: {
      aiAnalysesUsed: { increment: 1 },
    },
    create: {
      userId,
      aiAnalysesUsed: 1,
    },
  });
}

/**
 * Vérifie si l'utilisateur peut générer un rapport PDF
 */
export async function checkPDFReportLimit(userId: string): Promise<LimitCheckResult> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      subscription: true,
      usageQuota: true,
    },
  });

  if (!user) {
    return { allowed: false, reason: 'Utilisateur non trouvé' };
  }

  const plan = getEffectivePlan(user.subscription);
  const limits = PLAN_LIMITS[plan];

  if (limits.pdfReportsPerQuarter === null) {
    return { allowed: true };
  }

  // Vérifier si le quota doit être réinitialisé (nouveau trimestre)
  let quota = user.usageQuota;
  if (quota) {
    const resetDate = new Date(quota.pdfReportsReset);
    const now = new Date();

    const resetQuarter = Math.floor(resetDate.getMonth() / 3);
    const currentQuarter = Math.floor(now.getMonth() / 3);

    // Si on est dans un nouveau trimestre, réinitialiser
    if (resetQuarter !== currentQuarter || resetDate.getFullYear() !== now.getFullYear()) {
      quota = await prisma.usageQuota.update({
        where: { userId },
        data: {
          pdfReportsUsed: 0,
          pdfReportsReset: now,
        },
      });
    }
  } else {
    quota = await prisma.usageQuota.create({
      data: { userId },
    });
  }

  if (quota.pdfReportsUsed >= limits.pdfReportsPerQuarter) {
    return {
      allowed: false,
      reason: `Vous avez utilisé votre rapport PDF du trimestre. Passez à PRO pour des rapports illimités.`,
      limit: limits.pdfReportsPerQuarter,
      current: quota.pdfReportsUsed,
      upgrade: true,
    };
  }

  return {
    allowed: true,
    limit: limits.pdfReportsPerQuarter,
    current: quota.pdfReportsUsed,
  };
}

/**
 * Incrémente le compteur de rapports PDF générés
 */
export async function incrementPDFReportUsage(userId: string): Promise<void> {
  await prisma.usageQuota.upsert({
    where: { userId },
    update: {
      pdfReportsUsed: { increment: 1 },
    },
    create: {
      userId,
      pdfReportsUsed: 1,
    },
  });
}

/**
 * Vérifie si l'utilisateur peut créer de nouvelles flashcards
 */
export async function checkFlashcardLimit(userId: string): Promise<LimitCheckResult> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      subscription: true,
      _count: {
        select: {
          openingFlashcards: true,
        },
      },
    },
  });

  if (!user) {
    return { allowed: false, reason: 'Utilisateur non trouvé' };
  }

  const plan = getEffectivePlan(user.subscription);
  const limits = PLAN_LIMITS[plan];

  if (limits.maxActiveFlashcards === null) {
    return { allowed: true };
  }

  if (user._count.openingFlashcards >= limits.maxActiveFlashcards) {
    return {
      allowed: false,
      reason: `Vous avez atteint la limite de ${limits.maxActiveFlashcards} flashcards. Passez à PRO pour des flashcards illimitées.`,
      limit: limits.maxActiveFlashcards,
      current: user._count.openingFlashcards,
      upgrade: true,
    };
  }

  return {
    allowed: true,
    limit: limits.maxActiveFlashcards,
    current: user._count.openingFlashcards,
  };
}

/**
 * Vérifie si l'utilisateur a accès à la préparation adversaire
 */
export async function checkOpponentPrepAccess(userId: string): Promise<LimitCheckResult> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      subscription: true,
    },
  });

  if (!user) {
    return { allowed: false, reason: 'Utilisateur non trouvé' };
  }

  const plan = getEffectivePlan(user.subscription);
  const limits = PLAN_LIMITS[plan];

  if (!limits.opponentPrepAccess) {
    return {
      allowed: false,
      reason: 'La préparation adversaire est réservée aux abonnés PRO et ULTIMATE.',
      upgrade: true,
    };
  }

  return { allowed: true };
}

/**
 * Récupère l'usage actuel de l'utilisateur
 */
export async function getUserUsage(userId: string): Promise<{
  goalsCount: number;
  aiAnalysesUsed: number;
  pdfReportsUsed: number;
}> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      usageQuota: true,
      _count: {
        select: {
          goals: {
            where: { status: 'active' },
          },
        },
      },
    },
  });

  return {
    goalsCount: user?._count.goals || 0,
    aiAnalysesUsed: user?.usageQuota?.aiAnalysesUsed || 0,
    pdfReportsUsed: user?.usageQuota?.pdfReportsUsed || 0,
  };
}
