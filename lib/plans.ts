export type PlanType = 'free' | 'pro' | 'ultimate';

export interface PlanLimits {
  maxGoals: number | null; // null = illimité
  historyMonths: number | null;
  aiAnalysesPerMonth: number | null;
  pdfReportsPerQuarter: number | null;
  maxActiveFlashcards: number | null; // null = illimité
  opponentPrepAccess: boolean;
}

export interface PlanInfo {
  name: string;
  description: string;
  price: number; // EUR par mois
  limits: PlanLimits;
  features: string[];
}

export const PLAN_LIMITS: Record<PlanType, PlanLimits> = {
  free: {
    maxGoals: 3,
    historyMonths: 3,
    aiAnalysesPerMonth: 5,
    pdfReportsPerQuarter: 1,
    maxActiveFlashcards: 10,
    opponentPrepAccess: false,
  },
  pro: {
    maxGoals: null,
    historyMonths: null,
    aiAnalysesPerMonth: null,
    pdfReportsPerQuarter: null,
    maxActiveFlashcards: null,
    opponentPrepAccess: true,
  },
  ultimate: {
    maxGoals: null,
    historyMonths: null,
    aiAnalysesPerMonth: null,
    pdfReportsPerQuarter: null,
    maxActiveFlashcards: null,
    opponentPrepAccess: true,
  },
};

export const PLANS: Record<PlanType, PlanInfo> = {
  free: {
    name: 'Gratuit',
    description: 'Pour commencer à suivre votre progression',
    price: 0,
    limits: PLAN_LIMITS.free,
    features: [
      '3 objectifs maximum',
      'Historique 3 mois',
      '5 analyses IA / mois',
      '1 rapport PDF / trimestre',
    ],
  },
  pro: {
    name: 'PRO',
    description: 'Pour les joueurs sérieux qui veulent progresser',
    price: 9.99,
    limits: PLAN_LIMITS.pro,
    features: [
      'Objectifs illimités',
      'Historique complet',
      'Analyses IA illimitées',
      'Rapports PDF illimités',
      '3 Accountability Partners',
      'Groupes de 5 joueurs',
    ],
  },
  ultimate: {
    name: 'ULTIMATE',
    description: 'Pour les clubs et associations',
    price: 29.99,
    limits: PLAN_LIMITS.ultimate,
    features: [
      'Tout PRO inclus',
      'Accountability Partners illimités',
      'Clubs jusqu\'à 100 membres',
      'Tournois illimités',
      '10,000 req/mois API',
      'Widgets premium Streamer',
    ],
  },
};

export const TRIAL_DAYS = 14;

export const STRIPE_PRICE_IDS = {
  pro: process.env.STRIPE_PRO_MONTHLY_PRICE_ID || '',
  ultimate: process.env.STRIPE_ULTIMATE_MONTHLY_PRICE_ID || '',
};
