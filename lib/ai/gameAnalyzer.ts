import { GameForAnalysis, AggregatedStats } from '@/types/ai';

// Chess.com API game structure
interface ChessComGame {
  end_time: number;
  time_class: string;
  white: {
    username: string;
    rating: number;
    result: string;
  };
  black: {
    username: string;
    rating: number;
    result: string;
  };
  pgn?: string;
  url: string;
  rules: string;
}

// Result mapping from Chess.com to win/loss/draw
function getResult(playerResult: string): 'win' | 'loss' | 'draw' {
  const wins = ['win', 'resigned', 'timeout', 'abandoned', 'checkmated'];
  const draws = ['agreed', 'repetition', 'stalemate', 'insufficient', '50move', 'timevsinsufficient'];

  // If player's result is 'win' or opponent resigned/timeout/abandoned/checkmated
  if (playerResult === 'win') return 'win';

  // Draw conditions
  if (draws.includes(playerResult)) return 'draw';

  // Otherwise loss
  return 'loss';
}

// Extract opening name from PGN
export function extractOpening(pgn: string | undefined): { name: string; eco: string } {
  if (!pgn) return { name: 'Unknown', eco: '' };

  // Try ECOUrl first
  const ecoUrlMatch = pgn.match(/\[ECOUrl\s+"https:\/\/www\.chess\.com\/openings\/([^"]+)"\]/);
  if (ecoUrlMatch) {
    const name = ecoUrlMatch[1]
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
      .replace(/\d+/g, '') // Remove move numbers
      .trim();

    const ecoMatch = pgn.match(/\[ECO\s+"([^"]+)"\]/);
    return { name, eco: ecoMatch?.[1] || '' };
  }

  // Fallback to ECO code
  const ecoMatch = pgn.match(/\[ECO\s+"([^"]+)"\]/);
  return { name: ecoMatch?.[1] || 'Unknown', eco: ecoMatch?.[1] || '' };
}

// Count moves in a game from PGN
function countMoves(pgn: string | undefined): number {
  if (!pgn) return 0;

  // Find the moves section (after the headers)
  const movesMatch = pgn.match(/\n\n([\s\S]+)$/);
  if (!movesMatch) return 0;

  const moves = movesMatch[1];
  // Count move numbers (1. 2. 3. etc.)
  const moveNumbers = moves.match(/\d+\./g);
  return moveNumbers ? moveNumbers.length : 0;
}

// Fetch last N games from Chess.com
export async function fetchLastGames(username: string, count: number = 100): Promise<ChessComGame[]> {
  const games: ChessComGame[] = [];

  // Get archives list
  const archivesResponse = await fetch(
    `https://api.chess.com/pub/player/${username}/games/archives`
  );

  if (!archivesResponse.ok) {
    throw new Error(`Failed to fetch archives for ${username}`);
  }

  const archivesData = await archivesResponse.json();
  const archives: string[] = archivesData.archives || [];

  // Fetch from most recent archives until we have enough games
  for (let i = archives.length - 1; i >= 0 && games.length < count; i--) {
    const archiveResponse = await fetch(archives[i]);
    if (!archiveResponse.ok) continue;

    const archiveData = await archiveResponse.json();
    const monthGames: ChessComGame[] = archiveData.games || [];

    // Filter for standard chess only and sort by most recent
    const standardGames = monthGames
      .filter(g => g.rules === 'chess')
      .sort((a, b) => b.end_time - a.end_time);

    games.push(...standardGames);
  }

  // Return only the requested number, most recent first
  return games.slice(0, count);
}

// Transform Chess.com games to our analysis format
export function transformGames(games: ChessComGame[], username: string): GameForAnalysis[] {
  const lowercaseUsername = username.toLowerCase();

  return games.map(game => {
    const isWhite = game.white.username.toLowerCase() === lowercaseUsername;
    const playerData = isWhite ? game.white : game.black;
    const opponentData = isWhite ? game.black : game.white;
    const opening = extractOpening(game.pgn);

    return {
      endTime: game.end_time,
      timeClass: game.time_class,
      playerColor: isWhite ? 'white' : 'black',
      playerRating: playerData.rating,
      opponentRating: opponentData.rating,
      result: getResult(playerData.result),
      resultReason: playerData.result,
      opening: opening.name,
      eco: opening.eco,
      pgn: game.pgn || '',
      url: game.url,
      moveCount: countMoves(game.pgn),
    };
  });
}

// Aggregate statistics from games
export function aggregateStats(games: GameForAnalysis[]): AggregatedStats {
  const totalGames = games.length;
  const wins = games.filter(g => g.result === 'win').length;
  const losses = games.filter(g => g.result === 'loss').length;
  const draws = games.filter(g => g.result === 'draw').length;

  // By time class
  const byTimeClass: AggregatedStats['byTimeClass'] = {};
  games.forEach(game => {
    if (!byTimeClass[game.timeClass]) {
      byTimeClass[game.timeClass] = {
        games: 0,
        wins: 0,
        losses: 0,
        draws: 0,
        winrate: 0,
        avgRating: 0,
      };
    }
    const tc = byTimeClass[game.timeClass];
    tc.games++;
    tc.avgRating = ((tc.avgRating * (tc.games - 1)) + game.playerRating) / tc.games;
    if (game.result === 'win') tc.wins++;
    else if (game.result === 'loss') tc.losses++;
    else tc.draws++;
  });
  // Calculate winrates
  Object.values(byTimeClass).forEach(tc => {
    tc.winrate = tc.games > 0 ? (tc.wins / tc.games) * 100 : 0;
  });

  // By color
  const whiteGames = games.filter(g => g.playerColor === 'white');
  const blackGames = games.filter(g => g.playerColor === 'black');
  const asWhite = {
    games: whiteGames.length,
    wins: whiteGames.filter(g => g.result === 'win').length,
    winrate: whiteGames.length > 0
      ? (whiteGames.filter(g => g.result === 'win').length / whiteGames.length) * 100
      : 0,
  };
  const asBlack = {
    games: blackGames.length,
    wins: blackGames.filter(g => g.result === 'win').length,
    winrate: blackGames.length > 0
      ? (blackGames.filter(g => g.result === 'win').length / blackGames.length) * 100
      : 0,
  };

  // Openings
  const openingsMap: Map<string, { name: string; eco: string; games: number; wins: number }> = new Map();
  games.forEach(game => {
    const key = game.opening;
    if (!openingsMap.has(key)) {
      openingsMap.set(key, { name: game.opening, eco: game.eco, games: 0, wins: 0 });
    }
    const opening = openingsMap.get(key)!;
    opening.games++;
    if (game.result === 'win') opening.wins++;
  });
  const topOpenings = Array.from(openingsMap.values())
    .map(o => ({ ...o, winrate: o.games > 0 ? (o.wins / o.games) * 100 : 0 }))
    .sort((a, b) => b.games - a.games)
    .slice(0, 10);

  // Hourly performance
  const hourlyMap: Map<number, { games: number; wins: number }> = new Map();
  games.forEach(game => {
    const hour = new Date(game.endTime * 1000).getHours();
    if (!hourlyMap.has(hour)) {
      hourlyMap.set(hour, { games: 0, wins: 0 });
    }
    const h = hourlyMap.get(hour)!;
    h.games++;
    if (game.result === 'win') h.wins++;
  });
  const hourlyPerformance = Array.from(hourlyMap.entries())
    .map(([hour, data]) => ({
      hour,
      games: data.games,
      winrate: data.games > 0 ? (data.wins / data.games) * 100 : 0,
    }))
    .sort((a, b) => a.hour - b.hour);

  // Result reasons
  const reasonsMap: Map<string, number> = new Map();
  games.forEach(game => {
    const reason = game.resultReason;
    reasonsMap.set(reason, (reasonsMap.get(reason) || 0) + 1);
  });
  const resultReasons = Array.from(reasonsMap.entries())
    .map(([reason, count]) => ({
      reason,
      count,
      percentage: totalGames > 0 ? (count / totalGames) * 100 : 0,
    }))
    .sort((a, b) => b.count - a.count);

  // Rating trend (from oldest to newest)
  const sortedByTime = [...games].sort((a, b) => a.endTime - b.endTime);
  const startRating = sortedByTime[0]?.playerRating || 0;
  const endRating = sortedByTime[sortedByTime.length - 1]?.playerRating || 0;
  const ratingChange = endRating - startRating;

  // Game length stats
  const moveCounts = games.map(g => g.moveCount).filter(m => m > 0);
  const avgMoveCount = moveCounts.length > 0
    ? Math.round(moveCounts.reduce((a, b) => a + b, 0) / moveCounts.length)
    : 0;
  const shortGames = games.filter(g => g.moveCount > 0 && g.moveCount < 20).length;
  const longGames = games.filter(g => g.moveCount > 50).length;

  return {
    totalGames,
    wins,
    losses,
    draws,
    winrate: totalGames > 0 ? (wins / totalGames) * 100 : 0,
    byTimeClass,
    asWhite,
    asBlack,
    topOpenings,
    hourlyPerformance,
    resultReasons,
    ratingTrend: {
      start: startRating,
      end: endRating,
      change: ratingChange,
      direction: ratingChange > 20 ? 'up' : ratingChange < -20 ? 'down' : 'stable',
    },
    avgMoveCount,
    shortGames,
    longGames,
  };
}

// Main function to analyze a player's games
export async function analyzePlayerGames(username: string, gameCount: number = 100): Promise<{
  games: GameForAnalysis[];
  stats: AggregatedStats;
}> {
  const rawGames = await fetchLastGames(username, gameCount);
  const games = transformGames(rawGames, username);
  const stats = aggregateStats(games);

  return { games, stats };
}
