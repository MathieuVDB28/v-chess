// Lecture des parties Chess.com, dans un format commun à toutes les pages.

const API = 'https://api.chess.com/pub/player';

export type Outcome = 'win' | 'draw' | 'loss';

export interface PlayedGame {
  url: string;
  endTime: number; // millisecondes
  timeClass: string;
  isWhite: boolean;
  rating: number;
  opponent: string;
  opponentRating: number;
  outcome: Outcome;
  reason: string;
}

interface RawPlayer {
  username: string;
  rating: number;
  result: string;
}

interface RawGame {
  url: string;
  end_time: number;
  time_class: string;
  white: RawPlayer;
  black: RawPlayer;
}

const DRAWS = new Set(['agreed', 'repetition', 'stalemate', 'insufficient', '50move', 'timevsinsufficient']);

const REASONS: Record<string, string> = {
  checkmated: 'par mat',
  resigned: 'par abandon',
  timeout: 'au temps',
  abandoned: 'par forfait',
  agreed: 'par accord mutuel',
  repetition: 'par répétition',
  stalemate: 'par pat',
  insufficient: 'par matériel insuffisant',
  '50move': 'par la règle des 50 coups',
  timevsinsufficient: 'au temps, matériel insuffisant',
};

export const TIME_CLASSES: Record<string, string> = {
  bullet: 'Bullet',
  blitz: 'Blitz',
  rapid: 'Rapid',
  daily: 'Daily',
};

export function outcomeOf(result: string): Outcome {
  if (result === 'win') return 'win';
  return DRAWS.has(result) ? 'draw' : 'loss';
}

export function toPlayedGame(game: RawGame, username: string): PlayedGame {
  const isWhite = game.white.username.toLowerCase() === username.toLowerCase();
  const me = isWhite ? game.white : game.black;
  const other = isWhite ? game.black : game.white;
  const outcome = outcomeOf(me.result);

  return {
    url: game.url,
    endTime: game.end_time * 1000,
    timeClass: game.time_class,
    isWhite,
    rating: me.rating,
    opponent: other.username,
    opponentRating: other.rating,
    outcome,
    reason: REASONS[outcome === 'win' ? other.result : me.result] ?? '',
  };
}

export async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url).catch(() => {
    throw new Error('Chess.com est injoignable');
  });
  if (!response.ok) {
    throw new Error(response.status === 404 ? 'Joueur introuvable sur Chess.com' : 'Chess.com ne répond pas');
  }
  return response.json();
}

export const playerUrl = (username: string) => `${API}/${encodeURIComponent(username)}`;

/** Adresses des archives mensuelles, de la plus ancienne à la plus récente. */
export async function fetchArchives(username: string): Promise<string[]> {
  const data = await fetchJson<{ archives?: string[] }>(`${playerUrl(username)}/games/archives`);
  return data.archives ?? [];
}

/** Parties d'une archive, de la plus ancienne à la plus récente. */
export async function fetchArchive(url: string, username: string): Promise<PlayedGame[]> {
  const data = await fetchJson<{ games?: RawGame[] }>(url);
  return (data.games ?? []).map((game) => toPlayedGame(game, username)).sort((a, b) => a.endTime - b.endTime);
}

/** Remonte les archives jusqu'à avoir assez de parties et assez de jours d'historique. */
export async function fetchRecentGames(
  username: string,
  { count = 0, since = Infinity, maxMonths = 12 }: { count?: number; since?: number; maxMonths?: number }
): Promise<PlayedGame[]> {
  const archives = (await fetchArchives(username)).slice(-maxMonths).reverse();
  let games: PlayedGame[] = [];

  // Une archive à la fois : Chess.com limite les requêtes en parallèle
  for (const url of archives) {
    games = [...(await fetchArchive(url, username)), ...games];
    if (games.length >= count && (since === Infinity || games[0]?.endTime <= since)) break;
  }
  return games;
}

export interface Tally {
  wins: number;
  draws: number;
  losses: number;
  total: number;
}

export function tally(games: Pick<PlayedGame, 'outcome'>[]): Tally {
  const result = { wins: 0, draws: 0, losses: 0, total: games.length };
  for (const game of games) {
    if (game.outcome === 'win') result.wins++;
    else if (game.outcome === 'draw') result.draws++;
    else result.losses++;
  }
  return result;
}

const plural = (count: number, word: string) => `${count} ${word}${count > 1 ? 's' : ''}`;

export const describeTally = ({ wins, draws, losses }: Tally) =>
  `${plural(wins, 'victoire')}, ${plural(draws, 'nulle')}, ${plural(losses, 'défaite')}`;

export function longestStreak(games: Pick<PlayedGame, 'outcome'>[], outcome: Outcome): number {
  let best = 0;
  let current = 0;
  for (const game of games) {
    current = game.outcome === outcome ? current + 1 : 0;
    best = Math.max(best, current);
  }
  return best;
}

export const percent = (part: number, total: number) => (total ? Math.round((part / total) * 100) : 0);

export const signed = (value: number) => (value > 0 ? `+${value}` : value < 0 ? `−${-value}` : '0');

/** Score d'échecs : 1 par victoire, ½ par nulle. */
export function formatScore(points: number): string {
  const whole = Math.floor(points);
  return points === whole ? String(whole) : `${whole || ''}½`;
}

/** Dernière valeur de chaque jour, pour des courbes lisibles. */
export function dailyLast<T extends { date: number }>(points: T[]): T[] {
  const days = new Map<string, T>();
  for (const point of points) days.set(new Date(point.date).toDateString(), point);
  return Array.from(days.values());
}

export const formatDate = (
  date: number | string,
  options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }
) => new Date(date).toLocaleDateString('fr-FR', options);
