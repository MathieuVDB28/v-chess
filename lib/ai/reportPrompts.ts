import type { MonthlyReportData } from '@/types/stats';

export function buildReportPrompt(data: MonthlyReportData, username: string): {
  systemPrompt: string;
  userPrompt: string;
} {
  const monthNames = [
    '', 'Janvier', 'Fevrier', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Aout', 'Septembre', 'Octobre', 'Novembre', 'Decembre',
  ];

  const systemPrompt = `Tu es un coach d'echecs professionnel et analyste de donnees.
Tu analyses les performances mensuelles d'un joueur d'echecs et fournis des insights constructifs.
Reponds TOUJOURS en francais.
Reponds au format JSON avec cette structure exacte :
{
  "summary": "Resume de 2-3 phrases du mois",
  "strengths": ["Force 1", "Force 2", "Force 3"],
  "areasToImprove": ["Axe d'amelioration 1", "Axe d'amelioration 2"],
  "suggestedGoals": ["Objectif 1 pour le mois prochain", "Objectif 2"]
}`;

  const ratingSummaryText = data.ratingSummary
    .map((r) => `${r.mode}: ${r.startRating} -> ${r.endRating} (${r.change > 0 ? '+' : ''}${r.change})`)
    .join('\n');

  const gamesText = data.gamesBreakdown
    .map((g) => `${g.mode}: ${g.total} parties (${g.wins}V/${g.losses}D/${g.draws}N, ${g.winRate}% winrate)`)
    .join('\n');

  const topVictoriesText = data.topVictories
    .map((v) => `Victoire vs ${v.opponentName} (${v.opponentRating}) en ${v.mode}`)
    .join('\n');

  const userPrompt = `Analyse les performances de ${username} pour ${monthNames[data.month]} ${data.year}:

RATINGS:
${ratingSummaryText || 'Aucune donnee'}

PARTIES:
${gamesText || 'Aucune partie'}
Total: ${data.totalGames} parties, winrate global: ${data.overallWinRate}%

TOP VICTOIRES:
${topVictoriesText || 'Aucune victoire notable'}

Fournis une analyse detaillee et des recommandations concretes.`;

  return { systemPrompt, userPrompt };
}
