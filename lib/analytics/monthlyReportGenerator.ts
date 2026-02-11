import type { Game, MonthlyReportData } from '@/types/stats';

export async function generateMonthlyReportData(
  username: string,
  month: number,
  year: number
): Promise<MonthlyReportData> {
  // Fetch games for the specific month
  const monthStr = String(month).padStart(2, '0');
  const archiveUrl = `https://api.chess.com/pub/player/${username}/games/${year}/${monthStr}`;

  const response = await fetch(archiveUrl);
  if (!response.ok) {
    throw new Error(`Failed to fetch games for ${year}/${monthStr}`);
  }

  const data = await response.json();
  const games: Game[] = data.games || [];

  if (games.length === 0) {
    return {
      month,
      year,
      ratingSummary: [],
      gamesBreakdown: [],
      topVictories: [],
      topDefeats: [],
      totalGames: 0,
      overallWinRate: 0,
    };
  }

  // Group by time class
  const byMode: Record<string, Game[]> = {};
  for (const game of games) {
    const tc = game.time_class;
    if (!byMode[tc]) byMode[tc] = [];
    byMode[tc].push(game);
  }

  const ratingSummary = Object.entries(byMode).map(([mode, modeGames]) => {
    const ratings = modeGames.map((g) => {
      const isWhite = g.white.username.toLowerCase() === username.toLowerCase();
      return isWhite ? g.white.rating : g.black.rating;
    });

    return {
      mode,
      startRating: ratings[0] || 0,
      endRating: ratings[ratings.length - 1] || 0,
      change: (ratings[ratings.length - 1] || 0) - (ratings[0] || 0),
      bestRating: Math.max(...ratings),
      worstRating: Math.min(...ratings),
    };
  });

  const gamesBreakdown = Object.entries(byMode).map(([mode, modeGames]) => {
    let wins = 0;
    let losses = 0;
    let draws = 0;

    for (const g of modeGames) {
      const isWhite = g.white.username.toLowerCase() === username.toLowerCase();
      const result = isWhite ? g.white.result : g.black.result;

      if (result === 'win') wins++;
      else if (['checkmated', 'timeout', 'resigned'].includes(result)) losses++;
      else draws++;
    }

    return {
      mode,
      total: modeGames.length,
      wins,
      losses,
      draws,
      winRate: modeGames.length > 0 ? Math.round((wins / modeGames.length) * 1000) / 10 : 0,
    };
  });

  // Top victories: wins against highest-rated opponents
  const victories: { opponentRating: number; opponentName: string; mode: string; date: number }[] = [];
  const defeats: { opponentRating: number; opponentName: string; mode: string; date: number }[] = [];

  for (const game of games) {
    const isWhite = game.white.username.toLowerCase() === username.toLowerCase();
    const player = isWhite ? game.white : game.black;
    const opponent = isWhite ? game.black : game.white;

    if (player.result === 'win') {
      victories.push({
        opponentRating: opponent.rating,
        opponentName: opponent.username,
        mode: game.time_class,
        date: game.end_time * 1000,
      });
    } else if (['checkmated', 'timeout', 'resigned'].includes(player.result)) {
      defeats.push({
        opponentRating: opponent.rating,
        opponentName: opponent.username,
        mode: game.time_class,
        date: game.end_time * 1000,
      });
    }
  }

  // Sort victories by opponent rating desc, defeats by opponent rating desc
  victories.sort((a, b) => b.opponentRating - a.opponentRating);
  defeats.sort((a, b) => b.opponentRating - a.opponentRating);

  const totalWins = gamesBreakdown.reduce((sum, g) => sum + g.wins, 0);

  return {
    month,
    year,
    ratingSummary,
    gamesBreakdown,
    topVictories: victories.slice(0, 3),
    topDefeats: defeats.slice(0, 3),
    totalGames: games.length,
    overallWinRate: games.length > 0 ? Math.round((totalWins / games.length) * 1000) / 10 : 0,
  };
}
