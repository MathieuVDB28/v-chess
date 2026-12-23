'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Loading, Notice, OutcomeBar, Panel } from '@/app/components/ui';
import FormChart from '@/app/components/FormChart';
import { GameList, TimeClassIcon } from '@/app/components/ui/games';
import { Rook } from '@/app/components/ui/Logo';
import {
  TIME_CLASSES,
  fetchJson,
  fetchRecentGames,
  percent,
  playerUrl,
  signed,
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
const FORM_SIZE = 30; // parties affichées sur la courbe

type Mode = (typeof MODES)[number];

function countryName(url?: string) {
  const code = url?.split('/').pop();
  try {
    return code ? new Intl.DisplayNames(['fr'], { type: 'region' }).of(code) : null;
  } catch {
    return null; // Chess.com a des codes à lui, comme XE pour l'Angleterre
  }
}

const isMode = (value: string): value is Mode => (MODES as readonly string[]).includes(value);

/** Écart entre l'Elo actuel et celui d'il y a 30 jours, ou null sans partie sur la période. */
function monthlyChange(games: PlayedGame[], mode: string, current: number) {
  const played = games.filter((game) => game.timeClass === mode);
  const start = Date.now() - 30 * DAY;
  const recent = played.filter((game) => game.endTime >= start);
  if (recent.length === 0) return null;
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
  const [chosen, setChosen] = useState<Mode | null>(null);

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

    fetchRecentGames(username, { count: 64, since: Date.now() - 90 * DAY })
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

  const played = games ?? [];
  // Par défaut, la cadence jouée en dernier
  const mode = chosen ?? MODES.find((value) => value === played.filter((game) => isMode(game.timeClass)).at(-1)?.timeClass) ?? 'blitz';
  const form = played.filter((game) => game.timeClass === mode).slice(-FORM_SIZE);
  const country = countryName(player.country);

  return (
    <div className="page">
      <section className="profile jade">
        <div className="grid content-between gap-6 p-5 sm:p-7 md:!pr-0">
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

          <div className="grid gap-1.5" role="group" aria-label="Cadence affichée">
            {MODES.map((value) => {
              const rating = stats[`chess_${value}`]?.last?.rating;
              const change = rating && games && !gamesError ? monthlyChange(games, value, rating) : undefined;
              return (
                <button key={value} type="button" className="mode-row" aria-pressed={value === mode} onClick={() => setChosen(value)}>
                  <span className="flex items-center gap-2.5 font-semibold">
                    <TimeClassIcon timeClass={value} />
                    {TIME_CLASSES[value]}
                  </span>
                  <span className="figure text-[28px]">{rating ?? '–'}</span>
                  <span className="hint text-right">
                    {change === undefined ? '' : change === null ? 'Pas joué ce mois' : `${signed(change)} ce mois`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="profile-chart">
          {games === null ? (
            <p className="hint m-auto" role="status">Chargement des parties…</p>
          ) : gamesError ? (
            <p className="hint m-auto">Les parties n&apos;ont pas pu être chargées. Recharge la page pour réessayer.</p>
          ) : form.length < 2 ? (
            <p className="hint m-auto text-center">Pas assez de parties récentes en {TIME_CLASSES[mode]}.</p>
          ) : (
            <FormChart key={mode} games={form} />
          )}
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

      {played.length > 0 && (
        <Panel title="Dernières parties" action={<Link className="btn" href={`/chesscom/user/${username}/games`}>Toutes les parties</Link>}>
          <GameList games={played.slice(-6).reverse()} />
        </Panel>
      )}
    </div>
  );
}
