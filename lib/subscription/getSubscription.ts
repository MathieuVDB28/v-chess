import { Subscription } from '@prisma/client';
import { PlanType, PLAN_LIMITS, PlanLimits, TRIAL_DAYS } from '../plans';

export interface EffectiveSubscription {
  plan: PlanType;
  status: string;
  limits: PlanLimits;
  isTrialing: boolean;
  trialDaysRemaining: number | null;
  trialEnd: Date | null;
  currentPeriodEnd: Date | null;
  cancelAtPeriodEnd: boolean;
}

/**
 * Détermine le plan effectif d'un utilisateur en tenant compte du trial
 */
export function getEffectivePlan(subscription: Subscription | null): PlanType {
  if (!subscription) return 'free';

  // Vérifier si le trial est encore actif
  if (subscription.status === 'trialing' && subscription.trialEnd) {
    if (new Date(subscription.trialEnd) > new Date()) {
      return 'pro'; // Le trial donne accès PRO
    }
    // Trial expiré, retourner au plan de base
    return 'free';
  }

  // Vérifier si l'abonnement est actif
  if (['active', 'trialing'].includes(subscription.status)) {
    return subscription.plan as PlanType;
  }

  // Pour les statuts canceled, past_due, etc. - retourner free
  return 'free';
}

/**
 * Récupère toutes les informations de subscription pour l'affichage
 */
export function getEffectiveSubscription(subscription: Subscription | null): EffectiveSubscription {
  const plan = getEffectivePlan(subscription);
  const limits = PLAN_LIMITS[plan];

  let isTrialing = false;
  let trialDaysRemaining: number | null = null;
  let trialEnd: Date | null = null;

  if (subscription?.status === 'trialing' && subscription.trialEnd) {
    const trialEndDate = new Date(subscription.trialEnd);
    if (trialEndDate > new Date()) {
      isTrialing = true;
      trialEnd = trialEndDate;
      trialDaysRemaining = Math.ceil(
        (trialEndDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
      );
    }
  }

  return {
    plan,
    status: subscription?.status || 'none',
    limits,
    isTrialing,
    trialDaysRemaining,
    trialEnd,
    currentPeriodEnd: subscription?.currentPeriodEnd || null,
    cancelAtPeriodEnd: subscription?.cancelAtPeriodEnd || false,
  };
}

/**
 * Calcule la date de fin de trial pour un nouvel utilisateur
 */
export function calculateTrialEnd(): Date {
  return new Date(Date.now() + TRIAL_DAYS * 24 * 60 * 60 * 1000);
}
