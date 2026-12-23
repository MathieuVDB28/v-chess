// Accès aux joueurs et aux parties, identique pour Chess.com et Lichess.
import { getDB } from '@/lib/db/indexedDB';
import {
  fetchArchive,
  fetchArchives,
  fetchJson,
  fetchRecentGames,
  playerUrl,
  toPlayedGame,
  type PlayedGame,
  type Platform,
  type RawGame,
} from './games';

export const PLATFORMS: Record<Platform, string> = { chesscom: 'Chess.com', lichess: 'Lichess' };

export const profilePath = (platform: Platform, username: string) => `/${platform}/user/${encodeURIComponent(username)}`;

export interface ModeRecord {
  win: number;
  draw: number;
  loss: number;
  best?: number;
}

export interface Player {
  avatar?: string;
  country?: string; // code à deux lettres
  ratings: Record<string, number>;
  modes: string[]; // cadences à afficher sur le profil
  ratedGames?: number;
}

export type Progress = (done: number, total: number, unit: 'mois' | 'parties') => void;

// ---------- Lichess ----------

const LICHESS = 'https://lichess.org/api';
const PERFS = 'bullet,blitz,rapid,classical,correspondence';
const HISTORY_LIMIT = 1000;
const BATCH = 100; // Lichess envoie au mieux une vingtaine de parties par seconde
const DAY = 24 * 60 * 60 * 1000;

interface LichessSide {
  user?: { name: string };
  aiLevel?: number;
  rating?: number;
  ratingDiff?: number;
}

interface LichessGame {
  id: string;
  speed: string;
  status: string;
  winner?: 'white' | 'black';
  lastMoveAt: number;
  createdAt: number;
  moves?: string;
  opening?: { name: string };
  players: { white: LichessSide; black: LichessSide };
}

interface LichessUser {
  createdAt: number;
  count?: { rated?: number };
  profile?: { flag?: string };
  perfs?: Record<string, { games: number; rating?: number }>;
}

const LOSS: Record<string, string> = { mate: 'checkmated', resign: 'resigned', outoftime: 'timeout', timeout: 'abandoned' };
const DRAW: Record<string, string> = { stalemate: 'stalemate', outoftime: 'timevsinsufficient' };

/** Met une partie Lichess au format Chess.com, déjà compris par tous les calculs du site. */
export function fromLichess(game: LichessGame): RawGame {
  const side = (color: 'white' | 'black') => {
    const player = game.players[color];
    const result = !game.winner
      ? DRAW[game.status] ?? 'draw'
      : game.winner === color
        ? 'win'
        : LOSS[game.status] ?? 'lost';
    return {
      username: player.user?.name ?? (player.aiLevel ? `Stockfish niveau ${player.aiLevel}` : 'Anonyme'),
      known: !!player.user,
      rating: (player.rating ?? 0) + (player.ratingDiff ?? 0),
      result,
    };
  };

  return {
    platform: 'lichess',
    url: `https://lichess.org/${game.id}`,
    end_time: Math.floor((game.lastMoveAt ?? game.createdAt) / 1000),
    time_class: game.speed === 'correspondence' ? 'daily' : game.speed,
    rules: 'chess',
    white: side('white'),
    black: side('black'),
    pgn: `[Opening "${game.opening?.name ?? 'Autre'}"]\n\n${game.moves ?? ''}`,
  };
}

// Lichess n'accepte qu'une requête à la fois : elles passent l'une après l'autre
let queue: Promise<unknown> = Promise.resolve();

function lichess<T>(path: string, read: (response: Response) => Promise<T>, signal?: AbortSignal): Promise<T> {
  const task = queue.then(async () => {
    signal?.throwIfAborted();
    const response = await fetch(`${LICHESS}${path}`, { signal, headers: { Accept: 'application/x-ndjson, application/json' } }).catch((error) => {
      if (signal?.aborted) throw error;
      throw new Error('Lichess est injoignable');
    });
    if (response.status === 404) throw new Error('Joueur introuvable sur Lichess');
    if (response.status === 429) throw new Error('Lichess limite les demandes, réessaie dans une minute');
    if (!response.ok) throw new Error('Lichess ne répond pas');
    return read(response);
  });
  queue = task.catch(() => {});
  return task;
}

const readJson = <T>(response: Response) => response.json() as Promise<T>;

/** Lit les parties une par une, au fil de leur arrivée. */
async function readGames(response: Response, onGame?: (count: number) => void): Promise<RawGame[]> {
  const games: RawGame[] = [];
  const add = (line: string) => {
    if (!line.trim()) return;
    games.push(fromLichess(JSON.parse(line)));
    onGame?.(games.length);
  };

  const reader = response.body!.getReader();
  const decoder = new TextDecoder();
  let rest = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    const lines = (rest + decoder.decode(value, { stream: true })).split('\n');
    rest = lines.pop() ?? '';
    lines.forEach(add);
  }
  add(rest);
  return games.sort((a, b) => a.end_time - b.end_time);
}

const lichessUser = (username: string, signal?: AbortSignal) =>
  lichess(`/user/${encodeURIComponent(username)}`, readJson<LichessUser>, signal);

function lichessGames(username: string, query: Record<string, string | number | boolean>, signal?: AbortSignal, onGame?: (count: number) => void) {
  const params = new URLSearchParams({ perfType: PERFS, moves: 'false' });
  Object.entries(query).forEach(([key, value]) => params.set(key, String(value)));
  return lichess(`/games/user/${encodeURIComponent(username)}?${params}`, (response) => readGames(response, onGame), signal);
}

const played = (games: RawGame[], username: string) => games.map((game) => toPlayedGame(game, username));

export interface History {
  games: RawGame[];
  loading: boolean; // d'autres parties arrivent encore
  total: number; // parties attendues au bout de la lecture
  truncated: boolean; // seules les parties récentes sont lues
}

/**
 * Lit l'historique Lichess par paquets, du plus récent au plus ancien, et appelle `onUpdate` après chacun.
 * Les parties déjà lues restent dans le navigateur : ensuite, seules les nouvelles sont demandées.
 */
async function readLichessHistory(username: string, rated: number, onUpdate: (history: History) => void, signal?: AbortSignal, onProgress?: Progress) {
  const key = `lichess:${username.toLowerCase()}`;
  const db = await getDB().catch(() => null);
  let games: RawGame[] = (await db?.get('gameArchives', key).catch(() => undefined))?.games ?? [];
  const total = Math.max(games.length, Math.min(HISTORY_LIMIT, rated));

  const batch = (query: Record<string, number>) =>
    lichessGames(username, { rated: true, moves: true, opening: true, max: BATCH, ...query }, signal, (count) =>
      onProgress?.(games.length + count, Math.max(total, games.length + count), 'parties')
    );
  const merge = (lists: RawGame[][]) =>
    Array.from(new Map(lists.flat().map((game) => [game.url, game])).values()).sort((a, b) => a.end_time - b.end_time);
  const publish = (loading: boolean) =>
    onUpdate({ games, loading, total, truncated: !loading && rated > HISTORY_LIMIT });
  const save = () =>
    db
      ?.put('gameArchives', { username, platform: 'lichess', archiveUrl: key, yearMonth: '', games, lastUpdated: Date.now() })
      .catch(() => {}); // stockage plein ou refusé : on relira les parties la prochaine fois

  // 1. Les parties jouées depuis la dernière visite. On ne les ajoute qu'une fois toutes lues, pour ne pas laisser de trou.
  if (games.length) {
    publish(true);
    const since = games[games.length - 1].end_time * 1000 - DAY;
    let recent: RawGame[] = [];
    for (;;) {
      const next = await batch(recent.length ? { since, until: recent[0].end_time * 1000 } : { since });
      const before = recent.length;
      recent = merge([recent, next]);
      if (next.length < BATCH || recent.length === before) break;
    }
    games = merge([games, recent]);
    await save();
  }

  // 2. Les plus anciennes, jusqu'à la limite
  while (games.length < Math.min(HISTORY_LIMIT, rated)) {
    const next = await batch(games.length ? { until: games[0].end_time * 1000 } : {});
    const before = games.length;
    games = merge([games, next]);
    await save();
    if (next.length < BATCH || games.length === before) break;
    if (games.length < Math.min(HISTORY_LIMIT, rated)) publish(true);
  }
  publish(false);
}

// ---------- Commun ----------

type ChessComStats = Record<string, { last?: { rating: number }; best?: { rating: number }; record?: { win: number; loss: number; draw: number } } | undefined>;

const chessComStats = (username: string) => fetchJson<ChessComStats>(`${playerUrl(username)}/stats`);

export async function fetchPlayer(platform: Platform, username: string, signal?: AbortSignal): Promise<Player> {
  if (platform === 'lichess') {
    const user = await lichessUser(username, signal);
    const perfs = Object.entries(user.perfs ?? {}).filter(([key, perf]) => PERFS.split(',').includes(key) && perf.games > 0 && perf.rating);
    const ratings = Object.fromEntries(perfs.map(([key, perf]) => [key === 'correspondence' ? 'daily' : key, perf.rating!]));
    const modes = ['bullet', 'blitz', 'rapid', 'classical'].filter((mode) => ratings[mode]);
    return {
      country: user.profile?.flag,
      ratings,
      modes: modes.length ? modes : ['bullet', 'blitz', 'rapid'],
      ratedGames: user.count?.rated ?? 0,
    };
  }

  const [player, stats] = await Promise.all([
    fetchJson<{ avatar?: string; country?: string }>(playerUrl(username)),
    chessComStats(username),
  ]);
  const ratings: Record<string, number> = {};
  for (const mode of ['bullet', 'blitz', 'rapid', 'daily']) {
    const rating = stats[`chess_${mode}`]?.last?.rating;
    if (rating) ratings[mode] = rating;
  }
  return { avatar: player.avatar, country: player.country?.split('/').pop(), ratings, modes: ['bullet', 'blitz', 'rapid'] };
}

/** Bilan victoires, nulles, défaites et record de chaque cadence. */
export async function fetchRecords(platform: Platform, username: string, modes: string[], signal?: AbortSignal): Promise<Record<string, ModeRecord>> {
  const records: Record<string, ModeRecord> = {};
  if (platform === 'lichess') {
    for (const mode of modes) {
      const { stat } = await lichess(
        `/user/${encodeURIComponent(username)}/perf/${mode}`,
        readJson<{ stat: { highest?: { int: number }; count: { win: number; draw: number; loss: number } } }>,
        signal
      );
      records[mode] = { win: stat.count.win, draw: stat.count.draw, loss: stat.count.loss, best: stat.highest?.int };
    }
    return records;
  }

  const stats = await chessComStats(username);
  for (const mode of modes) {
    const { record, best } = stats[`chess_${mode}`] ?? {};
    if (record) records[mode] = { win: record.win, draw: record.draw, loss: record.loss, best: best?.rating };
  }
  return records;
}

/** Dernières parties, de la plus ancienne à la plus récente. */
export async function fetchLatest(platform: Platform, username: string, signal?: AbortSignal): Promise<PlayedGame[]> {
  if (platform === 'lichess') return played(await lichessGames(username, { rated: true, max: 90 }, signal), username);
  return fetchRecentGames(username, { count: 64, since: Date.now() - 90 * DAY });
}

/** Parties jouées depuis une date, pour suivre un objectif. */
export async function fetchSince(platform: Platform, username: string, since: number, signal?: AbortSignal): Promise<PlayedGame[]> {
  if (platform === 'lichess') return played(await lichessGames(username, { rated: true, since, max: 500 }, signal), username);
  return fetchRecentGames(username, { since, maxMonths: 24 });
}

/** Mois à proposer, du plus ancien au plus récent. Chaque valeur se termine par /AAAA/MM. */
export async function fetchMonths(platform: Platform, username: string, signal?: AbortSignal): Promise<string[]> {
  if (platform === 'chesscom') return fetchArchives(username);

  const user = await lichessUser(username, signal);
  const [last] = await lichessGames(username, { max: 1 }, signal);
  if (!last) return [];
  const months: string[] = [];
  const end = new Date(last.end_time * 1000);
  const month = new Date(user.createdAt);
  month.setUTCDate(1);
  month.setUTCHours(0, 0, 0, 0);
  for (; month <= end; month.setUTCMonth(month.getUTCMonth() + 1)) {
    months.push(`lichess/${month.getUTCFullYear()}/${String(month.getUTCMonth() + 1).padStart(2, '0')}`);
  }
  return months;
}

export async function fetchMonth(platform: Platform, username: string, value: string, signal?: AbortSignal): Promise<PlayedGame[]> {
  if (platform === 'chesscom') return fetchArchive(value, username);
  const [year, month] = value.split('/').slice(-2).map(Number);
  return played(await lichessGames(username, { since: Date.UTC(year, month - 1), until: Date.UTC(year, month) - 1 }, signal), username);
}

/** Toutes les parties entre deux joueurs. */
export async function fetchAgainst(platform: Platform, username: string, opponent: string, signal?: AbortSignal, onProgress?: Progress): Promise<PlayedGame[]> {
  if (platform === 'lichess') {
    return played(await lichessGames(username, { vs: opponent }, signal, (count) => onProgress?.(count, count, 'parties')), username);
  }

  const archives = await fetchArchives(username);
  const wanted = opponent.toLowerCase();
  let found: PlayedGame[] = [];
  for (let index = 0; index < archives.length; index++) {
    signal?.throwIfAborted();
    const month = await fetchArchive(archives[index], username);
    found = found.concat(month.filter((game) => game.opponent.toLowerCase() === wanted));
    onProgress?.(index + 1, archives.length, 'mois');
  }
  return found;
}

/** Historique pour les statistiques, avec les coups. `onUpdate` peut être appelé plusieurs fois, avec de plus en plus de parties. */
export async function readHistory(
  platform: Platform,
  username: string,
  player: Player,
  onUpdate: (history: History) => void,
  signal?: AbortSignal,
  onProgress?: Progress
): Promise<void> {
  if (platform === 'lichess') return readLichessHistory(username, player.ratedGames ?? 0, onUpdate, signal, onProgress);

  const archives = await fetchArchives(username);
  let games: RawGame[] = [];
  for (let index = 0; index < archives.length; index++) {
    signal?.throwIfAborted();
    onProgress?.(index + 1, archives.length, 'mois');
    const month = await fetchJson<{ games?: RawGame[] }>(archives[index]).catch(() => null); // un mois illisible n'empêche pas les autres
    games = games.concat(month?.games ?? []);
  }
  onUpdate({ games: games.sort((a, b) => a.end_time - b.end_time), loading: false, total: games.length, truncated: false });
}
