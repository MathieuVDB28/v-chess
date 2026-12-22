'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Loading, Notice, OutcomeBar, Panel } from '@/app/components/ui';
import { GameList, OUTCOME_LABEL, POINT, SQUARE, TimeClassIcon } from '@/app/components/ui/games';
import { Rook } from '@/app/components/ui/Logo';
import {
  TIME_CLASSES,
  fetchJson,
  fetchRecentGames,
  formatDate,
  percent,
  playerUrl,
  signed,
  tally,
  type PlayedGame,
} from '@/lib/chess/games';

interface Player {
  username: string;
  avatar?: string;
  country?: string;
}

interface ModeStats {
  last?: { rating: number };
  best?: { rating: number };
  record?: { win: number; loss: number; draw: number };
}

const MODES = ['bullet', 'blitz', 'rapid'] as const;
const DAY = 24 * 60 * 60 * 1000;
const BOARD_SIZE = 64;

function countryName(url?: string) {
  const code = url?.split('/').pop();
  try {
    return code ? new Intl.DisplayNames(['fr'], { type: 'region' }).of(code) : null;
  } catch {
    return null; // Chess.com a des codes à lui, comme XE pour l'Angleterre
  }
}

/** Écart entre l'Elo actuel et celui d'il y a 30 jours. */
function monthlyChange(games: PlayedGame[], mode: string, current: number) {
  const played = games.filter((game) => game.timeClass === mode);
  const start = Date.now() - 30 * DAY;
  const recent = played.filter((game) => game.endTime >= start);
  if (recent.length === 0) return 0;
  const before = played.filter((game) => game.endTime < start).at(-1) ?? recent[0];
  return current - before.rating;
}

export default function UserPage() {
  const username = useParams()?.username as string;
  const [player, setPlayer] = useState<Player | null>(null);
  const [stats, setStats] = useState<Record<string, ModeStats>>({});
  const [games, setGames] = useState<PlayedGame[] | null>(null);
  const [gamesError, setGamesError] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<PlayedGame | null>(null);

  useEffect(() => {
    if (!username) return;
    let cancelled = false;

    Promise.all([
      fetchJson<Player>(playerUrl(username)),
      fetchJson<Record<string, ModeStats>>(`${playerUrl(username)}/stats`),
    ])
      .then(([playerData, statsData]) => {
        if (cancelled) return;
        setPlayer(playerData);
        setStats(statsData);
      })
      .catch((err: Error) => !cancelled && setError(err.message));

    fetchRecentGames(username, { count: BOARD_SIZE, since: Date.now() - 30 * DAY })
      .then((recent) => !cancelled && setGames(recent))
      .catch(() => {
        if (cancelled) return;
        setGames([]);
        setGamesError(true);
      });

    return () => {
      cancelled = true;
    };
  }, [username]);

  if (error) {
    return (
      <div className="page">
        <Notice title={error} action={<Link className="btn" href="/">Chercher un autre joueur</Link>}>
          Vérifie le pseudo « {decodeURIComponent(username)} » et ta connexion, puis réessaie.
        </Notice>
      </div>
    );
  }
  if (!player) return <Loading>Chargement du profil…</Loading>;

  const board = (games ?? []).slice(-BOARD_SIZE);
  const results = tally(board);
  const country = countryName(player.country);

  return (
    <div className="page">
      <section className="profile jade">
        <div className="grid content-between gap-6 p-5 sm:p-7">
          <div className="flex items-center gap-4">
            {player.avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={player.avatar} alt="" className="h-16 w-16 flex-none rounded-[18px] object-cover" />
            ) : (
              <span className="grid h-16 w-16 flex-none place-items-center rounded-[18px] bg-white text-[#00704a]">
                <Rook className="h-12 w-12" />
              </span>
            )}
            <div className="min-w-0">
              <h1 className="title break-words !text-[clamp(24px,3vw,34px)]">{decodeURIComponent(username)}</h1>
              <p className="hint">{country ? `${country}, sur Chess.com` : 'Sur Chess.com'}</p>
            </div>
          </div>

          <div>
            {MODES.map((mode) => {
              const rating = stats[`chess_${mode}`]?.last?.rating;
              return (
                <div key={mode} className="grid grid-cols-[minmax(0,1fr)_auto_96px] items-baseline gap-3.5 border-t border-white/15 py-3">
                  <span className="flex items-center gap-2.5 self-center">
                    <TimeClassIcon timeClass={mode} />
                    {TIME_CLASSES[mode]}
                  </span>
                  <span className="figure text-3xl">{rating ?? '–'}</span>
                  <span className="hint text-right">
                    {rating && games && !gamesError ? `${signed(monthlyChange(games, mode, rating))} en 30 j` : ''}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="grid min-h-[92px] content-start gap-1 rounded-2xl bg-white/10 px-3.5 py-3" aria-live="polite">
            {selected ? (
              <>
                <b>
                  {OUTCOME_LABEL[selected.outcome]} contre {selected.opponent} ({selected.opponentRating})
                </b>
                <span className="hint">
                  {TIME_CLASSES[selected.timeClass] ?? selected.timeClass} avec les {selected.isWhite ? 'blancs' : 'noirs'},{' '}
                  {selected.reason}, {formatDate(selected.endTime)}. Elo après la partie : {selected.rating}.{' '}
                  <a className="underline" href={selected.url} target="_blank" rel="noopener noreferrer">Voir la partie</a>
                </span>
              </>
            ) : games === null ? (
              <span className="hint">Chargement des parties…</span>
            ) : gamesError ? (
              <span className="hint">Les parties n&apos;ont pas pu être chargées. Recharge la page pour réessayer.</span>
            ) : results.total === 0 ? (
              <span className="hint">Aucune partie récente.</span>
            ) : (
              <>
                <b>{results.wins} victoires, {results.draws} nulles, {results.losses} défaites</b>
                <span className="hint">Sur les {results.total} dernières parties. Touche une case pour voir la partie.</span>
              </>
            )}
          </div>
        </div>

        <div className="board">
          {board.map((game) => (
            <button
              key={game.url}
              type="button"
              className={`square ${SQUARE[game.outcome]}`}
              aria-pressed={selected?.url === game.url}
              aria-label={`${OUTCOME_LABEL[game.outcome]} contre ${game.opponent}, ${formatDate(game.endTime)}`}
              onClick={() => setSelected(game)}
            >
              {POINT[game.outcome]}
            </button>
          ))}
          {Array.from({ length: BOARD_SIZE - board.length }, (_, index) => (
            <span key={index} className="square square-empty" />
          ))}
        </div>
      </section>

      <div className="grid gap-[18px] md:grid-cols-3">
        {MODES.map((mode) => {
          const { last, best, record } = stats[`chess_${mode}`] ?? {};
          if (!record) {
            return (
              <Panel key={mode} title={TIME_CLASSES[mode]} action={<TimeClassIcon timeClass={mode} />}>
                <p className="text-muted-foreground">Aucune partie classée.</p>
              </Panel>
            );
          }
          const total = record.win + record.draw + record.loss;
          const gap = best && last ? best.rating - last.rating : 0;
          return (
            <Panel key={mode} title={TIME_CLASSES[mode]} action={<TimeClassIcon timeClass={mode} />}>
              <div className="flex items-end justify-between gap-2">
                <span className="figure text-[34px]">{percent(record.win, total)} %</span>
                <span className="hint">de victoires</span>
              </div>
              <OutcomeBar tally={{ wins: record.win, draws: record.draw, losses: record.loss, total }} />
              <div className="hint flex justify-between">
                <span>{record.win} V</span>
                <span>{record.draw} N</span>
                <span>{record.loss} D</span>
              </div>
              {best && (
                <p className="hint">
                  Record {best.rating}
                  {gap > 0 ? `, à ${gap} points` : ', atteint en ce moment'}
                </p>
              )}
            </Panel>
          );
        })}
      </div>

      {board.length > 0 && (
        <Panel title="Dernières parties" action={<Link className="btn" href={`/chesscom/user/${username}/games`}>Toutes les parties</Link>}>
          <GameList games={board.slice(-6).reverse()} />
        </Panel>
      )}
    </div>
  );
}
