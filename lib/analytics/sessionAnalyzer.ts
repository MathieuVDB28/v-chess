import type { RatingPoint, GameSession, SessionImpactData } from '@/types/stats';

const SESSION_GAP_MS = 30 * 60 * 1000; // 30 minutes between games = new session

export function groupIntoSessions(data: RatingPoint[]): GameSession[] {
  if (data.length === 0) return [];

  const sessions: GameSession[] = [];
  let currentGames: RatingPoint[] = [data[0]];

  for (let i = 1; i < data.length; i++) {
    if (data[i].date - data[i - 1].date > SESSION_GAP_MS) {
      sessions.push(buildSession(currentGames));
      currentGames = [];
    }
    currentGames.push(data[i]);
  }

  if (currentGames.length > 0) {
    sessions.push(buildSession(currentGames));
  }

  return sessions;
}

function buildSession(games: RatingPoint[]): GameSession {
  const ratingChange =
    games.length >= 2
      ? games[games.length - 1].rating - games[0].rating
      : 0;

  return {
    games,
    startTime: games[0].date,
    endTime: games[games.length - 1].date,
    ratingChange,
  };
}

export function computeSessionImpact(sessions: GameSession[]): SessionImpactData[] {
  // For each game number position (1st, 2nd, 3rd...), compute average performance
  const maxSessionLength = Math.min(
    Math.max(...sessions.map(s => s.games.length), 0),
    15 // Cap at 15 games per session for display
  );

  if (maxSessionLength === 0) return [];

  const result: SessionImpactData[] = [];

  for (let pos = 0; pos < maxSessionLength; pos++) {
    const ratingChanges: number[] = [];
    let wins = 0;
    let total = 0;

    for (const session of sessions) {
      if (pos < session.games.length && pos > 0) {
        const change = session.games[pos].rating - session.games[pos - 1].rating;
        ratingChanges.push(change);
        if (session.games[pos].result === 'win') wins++;
        total++;
      } else if (pos === 0 && session.games.length > 0) {
        // First game has no "change" within session; use result only
        if (session.games[0].result === 'win') wins++;
        total++;
      }
    }

    const avgChange =
      ratingChanges.length > 0
        ? Math.round(
            (ratingChanges.reduce((sum, c) => sum + c, 0) / ratingChanges.length) * 10
          ) / 10
        : 0;

    result.push({
      gameNumber: pos + 1,
      avgRatingChange: avgChange,
      sampleSize: total,
      winRate: total > 0 ? Math.round((wins / total) * 1000) / 10 : 0,
    });
  }

  return result;
}
