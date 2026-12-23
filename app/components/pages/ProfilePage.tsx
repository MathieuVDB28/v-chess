'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Loading, Notice, OutcomeBar, Panel } from '@/app/components/ui';
import FormChart from '@/app/components/FormChart';
import { GameList, TimeClassIcon } from '@/app/components/ui/games';
import { Rook } from '@/app/components/ui/Logo';
import { percent, signed, timeClassLabel, type PlayedGame } from '@/lib/chess/games';
import { PLATFORMS, fetchLatest, fetchPlayer, fetchRecords, profilePath, type ModeRecord, type Player } from '@/lib/chess/platform';
import { usePlatform } from '@/lib/chess/usePlatform';

const DAY = 24 * 60 * 60 * 1000;
const FORM_SIZE = 30; // parties affichées sur la courbe

function countryName(code?: string) {
  try {
    return code ? new Intl.DisplayNames(['fr'], { type: 'region' }).of(code) : null;
  } catch {
    return null; // codes propres à chaque site, comme XE pour l'Angleterre
  }
}

/** Écart entre l'Elo actuel et celui d'il y a 30 jours, ou null sans partie sur la période. */
function monthlyChange(games: PlayedGame[], mode: string, current: number) {
  const played = games.filter((game) => game.timeClass === mode);
  const start = Date.now() - 30 * DAY;
  const recent = played.filter((game) => game.endTime >= start);
  if (recent.length === 0) return null;
  const before = played.filter((game) => game.endTime < start).at(-1) ?? recent[0];
  return current - before.rating;
}

export default function ProfilePage() {
  const { platform, username } = usePlatform();
  // Repart d'un état vide quand on change de joueur ou de plateforme
  return <Profile key={`${platform}/${username}`} platform={platform} username={username} />;
}

function Profile({ platform, username }: ReturnType<typeof usePlatform>) {
  const [player, setPlayer] = useState<Player | null>(null);
  const [records, setRecords] = useState<Record<string, ModeRecord> | null>(null);
  const [games, setGames] = useState<PlayedGame[] | null>(null);
  const [gamesError, setGamesError] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    fetchPlayer(platform, username, signal)
      .then((data) => {
        if (signal.aborted) return;
        setPlayer(data);

        const loadGames = () =>
          fetchLatest(platform, username, signal)
            .then((latest) => !signal.aborted && setGames(latest))
            .catch(() => {
              if (signal.aborted) return;
              setGames([]);
              setGamesError(true);
            });
        const recordsDone = fetchRecords(platform, username, data.modes.filter((mode) => data.ratings[mode]), signal)
          .then((result) => !signal.aborted && setRecords(result))
          .catch(() => !signal.aborted && setRecords({}));

        // Lichess traite une demande à la fois : les bilans, rapides, passent avant les parties
        if (platform === 'lichess') recordsDone.then(loadGames);
        else loadGames();
      })
      .catch((err: Error) => !signal.aborted && setError(err.message));

    return () => controller.abort();
  }, [platform, username]);

  if (error) {
    return (
      <div className="page">
        <Notice title={error} action={<Link className="btn" href="/">Chercher un autre joueur</Link>}>
          Vérifie le pseudo « {username} » et ta connexion, puis réessaie.
        </Notice>
      </div>
    );
  }
  if (!player) return <Loading>Chargement du profil…</Loading>;

  const played = games ?? [];
  // Par défaut, la cadence jouée en dernier
  const mode = chosen ?? played.filter((game) => player.modes.includes(game.timeClass)).at(-1)?.timeClass ?? player.modes[0];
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
              <h1 className="title break-words !text-[clamp(24px,3vw,34px)]">{username}</h1>
              <p className="hint">{country ? `${country}, sur ${PLATFORMS[platform]}` : `Sur ${PLATFORMS[platform]}`}</p>
            </div>
          </div>

          <div className="grid gap-1.5" role="group" aria-label="Cadence affichée">
            {player.modes.map((value) => {
              const rating = player.ratings[value];
              const change = rating && games && !gamesError ? monthlyChange(games, value, rating) : undefined;
              return (
                <button key={value} type="button" className="mode-row" aria-pressed={value === mode} onClick={() => setChosen(value)}>
                  <span className="flex items-center gap-2.5 font-semibold">
                    <TimeClassIcon timeClass={value} />
                    {timeClassLabel(value, platform)}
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
            <p className="hint m-auto text-center">Pas assez de parties récentes en {timeClassLabel(mode, platform)}.</p>
          ) : (
            <FormChart key={mode} games={form} />
          )}
        </div>
      </section>

      <div className={`grid gap-[18px] ${player.modes.length === 4 ? 'sm:grid-cols-2 xl:grid-cols-4' : 'md:grid-cols-3'}`}>
        {player.modes.map((mode) => {
          const record = records?.[mode];
          const title = timeClassLabel(mode, platform);
          if (!record) {
            return (
              <Panel key={mode} title={title} action={<TimeClassIcon timeClass={mode} />}>
                <p className="text-muted-foreground">{records === null ? 'Chargement…' : 'Aucune partie classée.'}</p>
              </Panel>
            );
          }
          const total = record.win + record.draw + record.loss;
          const gap = record.best ? Math.max(0, record.best - player.ratings[mode]) : 0;
          return (
            <Panel key={mode} title={title} action={<TimeClassIcon timeClass={mode} />}>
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
              {record.best && (
                <p className="hint">
                  Record {Math.max(record.best, player.ratings[mode])}
                  {gap > 0 ? `, à ${gap} points` : ', atteint en ce moment'}
                </p>
              )}
            </Panel>
          );
        })}
      </div>

      {played.length > 0 && (
        <Panel title="Dernières parties" action={<Link className="btn" href={`${profilePath(platform, username)}/games`}>Toutes les parties</Link>}>
          <GameList games={played.slice(-6).reverse()} />
        </Panel>
      )}
    </div>
  );
}
