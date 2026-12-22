// Fonctionnalités masquées pour l'instant. Le code reste en place :
// passer une valeur à true suffit pour réafficher l'onglet et rouvrir la page.
export const FEATURES = {
    aiCoach: false,
    openings: false,
    curriculum: false,
    billing: false, // page Tarifs, abonnement, et limite d'objectifs du plan gratuit
    monthlyReports: false, // rapports PDF mensuels avec analyse IA (onglet Stats + cron)
} as const;

export type FeatureKey = keyof typeof FEATURES;
