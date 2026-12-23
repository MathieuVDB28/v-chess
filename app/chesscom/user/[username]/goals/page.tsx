'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import dayjs from 'dayjs';
import { Check, Plus, Trash } from 'iconoir-react';
import { Area, ComposedChart, CartesianGrid, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { SyncStatusBadge } from '@/components/SyncStatusBadge';
import { useCachedFetch } from '@/hooks/useCachedFetch';
import { useGoalsOffline, type Goal } from '@/hooks/useGoalsOffline';
import { Dialog, Loading, Notice, PageHead, Panel, Segmented } from '@/app/components/ui';
import { grid, margin, ratingAxis, timeAxis, tooltip } from '@/app/components/ui/charts';
import { TimeClassIcon } from '@/app/components/ui/games';
import { TIME_CLASSES, dailyLast, fetchRecentGames, formatDate, playerUrl, signed, type PlayedGame } from '@/lib/chess/games';

type PlayerStats = Record<string, { last?: { rating: number } } | undefined>;
type Draft = Pick<Goal, 'gameMode' | 'startRating' | 'targetRating' | 'targetDate'>;

const DAY = 24 * 60 * 60 * 1000;
const MODES = ['bullet', 'blitz', 'rapid', 'daily'].map((value) => ({ value, label: TIME_CLASSES[value] }));

function project(goal: Goal, current: number) {
  const from = new Date(goal.createdAt).getTime();
  const to = new Date(goal.targetDate).getTime();
  const elapsed = Math.min(1, Math.max(0, (Date.now() - from) / (to - from || 1)));
  const gain = goal.targetRating - goal.startRating;
  return {
    from,
    to,
    expected: Math.round(goal.startRating + gain * elapsed),
    elapsed: elapsed * 100,
    progress: Math.min(100, Math.max(0, ((current - goal.startRating) / (gain || 1)) * 100)),
    daysLeft: Math.max(0, Math.ceil((to - Date.now()) / DAY)),
    daysTotal: Math.max(1, Math.round((to - from) / DAY)),
  };
}

function Track({ goal, current }: { goal: Goal; current: number }) {
  const { expected, elapsed, progress } = project(goal, current);
  const position =
    elapsed > 78 ? { right: 0 } : elapsed < 22 ? { left: 0 } : { left: `${elapsed}%`, transform: 'translateX(-50%)' };
  return (
    <div className="track" role="img" aria-label={`Elo actuel ${current}, repère du jour ${expected}, objectif ${goal.targetRating}`}>
      <span className="track-fill" style={{ width: `${progress}%` }} />
      <span className="track-mark" style={{ left: `${elapsed}%` }} />
      <span className="track-label !text-foreground" style={{ bottom: 24, ...position }}>Aujourd&apos;hui, vise {expected}</span>
      <span className="track-label" style={{ top: 22, left: 0 }}>Départ {goal.startRating}</span>
      <span className="track-label" style={{ top: 22, right: 0 }}>Objectif {goal.targetRating}</span>
    </div>
  );
}

interface Point {
  date: number;
  rating?: number;
  pace?: number;
}

const GoalTooltip = tooltip<Point>((point) => (
  <>
    {point.rating !== undefined && <b>{point.rating} Elo</b>}
    {point.rating === undefined && point.pace !== undefined && <b>{point.pace} prévus</b>}
    <br />
    {formatDate(point.date)}
  </>
));

function GoalCard({
  goal,
  current,
  games,
  onDone,
  onDelete,
}: {
  goal: Goal;
  current: number;
  games: PlayedGame[];
  onDone: () => void;
  onDelete: () => void;
}) {
  const { from, to, expected, daysLeft, daysTotal } = project(goal, current);
  const gap = current - expected;
  const label = TIME_CLASSES[goal.gameMode] ?? goal.gameMode;

  const points = useMemo<Point[]>(() => {
    const played = games
      .filter((game) => game.timeClass === goal.gameMode && game.endTime > from)
      .map((game) => ({ date: game.endTime, rating: game.rating }));
    return [
      { date: from, rating: goal.startRating, pace: goal.startRating },
      ...dailyLast(played),
      { date: Math.min(Date.now(), to), rating: current },
      { date: to, pace: goal.targetRating },
    ].sort((a, b) => a.date - b.date);
  }, [games, goal, from, to, current]);

  return (
    <section className="panel">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <TimeClassIcon timeClass={goal.gameMode} />
          <h2 className="heading">{label}, atteindre {goal.targetRating}</h2>
          <span className={`badge ${gap >= 0 ? 'badge-good' : 'badge-warn'}`}>
            {gap === 0 ? 'Dans le rythme' : gap > 0 ? `${gap} points d'avance` : `${-gap} points de retard`}
          </span>
          {goal.syncStatus && goal.syncStatus !== 'synced' && <SyncStatusBadge status={goal.syncStatus} />}
        </div>
        <div className="flex gap-2">
          <button type="button" className="btn" onClick={onDone}><Check className="h-5 w-5" />Terminé</button>
          <button type="button" className="btn btn-ghost !px-3" aria-label={`Supprimer l'objectif ${label}`} onClick={onDelete}>
            <Trash className="h-5 w-5" />
          </button>
        </div>
      </div>

      <Track goal={goal} current={current} />

      <dl className="facts">
        <div><dt>Elo actuel</dt><dd>{current}</dd></div>
        <div><dt>Progression</dt><dd>{signed(current - goal.startRating)} sur {goal.targetRating - goal.startRating}</dd></div>
        <div><dt>Jours restants</dt><dd>{daysLeft} sur {daysTotal}</dd></div>
        <div><dt>Date cible</dt><dd>{formatDate(goal.targetDate)}</dd></div>
      </dl>

      <div className="chart chart-small">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={points} margin={margin}>
            <CartesianGrid {...grid} />
            <XAxis dataKey="date" {...timeAxis(points.map((point) => point.date))} />
            <YAxis {...ratingAxis(points.map((point) => point.rating ?? point.pace ?? goal.startRating))} />
            <Tooltip content={<GoalTooltip />} />
            <ReferenceLine y={goal.targetRating} stroke="hsl(var(--foreground))" strokeDasharray="2 4" />
            <Area dataKey="rating" stroke="var(--win)" strokeWidth={2.2} fill="var(--win)" fillOpacity={0.13} connectNulls isAnimationActive={false} />
            <Line dataKey="pace" stroke="hsl(var(--muted-foreground))" strokeWidth={2} strokeDasharray="6 5" dot={false} connectNulls isAnimationActive={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <div className="legend">
        <span><i style={{ background: 'var(--win)' }} />Elo réel</span>
        <span><i style={{ background: 'hsl(var(--muted-foreground))', height: 3, verticalAlign: 4 }} />Rythme prévu</span>
      </div>
    </section>
  );
}

function NewGoalDialog({
  ratingOf,
  onCreate,
  onClose,
}: {
  ratingOf: (mode: string) => number | undefined;
  onCreate: (draft: Draft) => Promise<void>;
  onClose: () => void;
}) {
  const [mode, setMode] = useState('blitz');
  const [start, setStart] = useState(String(ratingOf('blitz') ?? 1000));
  const [target, setTarget] = useState(String((ratingOf('blitz') ?? 1000) + 100));
  const [date, setDate] = useState(dayjs().add(3, 'month').format('YYYY-MM-DD'));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const gain = Number(target) - Number(start);
  const targetDate = dayjs(`${date}T12:00`);
  const weeks = targetDate.diff(dayjs(), 'day') / 7;
  const valid = Number(start) > 0 && gain > 0 && weeks > 0;

  const chooseMode = (value: string) => {
    const rating = ratingOf(value) ?? 1000;
    setMode(value);
    setStart(String(rating));
    setTarget(String(rating + 100));
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!valid) return;
    setSaving(true);
    setError(null);
    try {
      await onCreate({
        gameMode: mode,
        startRating: Number(start),
        targetRating: Number(target),
        targetDate: targetDate.toISOString(),
      });
      onClose();
    } catch {
      setError("L'objectif n'a pas pu être enregistré. Réessaie.");
      setSaving(false);
    }
  };

  return (
    <Dialog title="Nouvel objectif" onClose={onClose}>
      <form className="grid gap-4" onSubmit={submit}>
        <Segmented label="Cadence" options={MODES} value={mode} onChange={chooseMode} />
        <div className="grid grid-cols-2 gap-3">
          <label className="field" htmlFor="goal-start">
            Elo de départ
            <input id="goal-start" className="input" type="number" inputMode="numeric" value={start} onChange={(event) => setStart(event.target.value)} />
          </label>
          <label className="field" htmlFor="goal-target">
            Elo à atteindre
            <input id="goal-target" className="input" type="number" inputMode="numeric" value={target} onChange={(event) => setTarget(event.target.value)} />
          </label>
        </div>
        <label className="field" htmlFor="goal-date">
          Date cible
          <input id="goal-date" className="input" type="date" min={dayjs().add(1, 'day').format('YYYY-MM-DD')} value={date} onChange={(event) => setDate(event.target.value)} />
        </label>
        <p className="panel-tint" aria-live="polite">
          {valid
            ? `Il faudra gagner ${gain} points, soit ${(gain / weeks).toFixed(1).replace('.', ',')} par semaine.`
            : "L'Elo à atteindre doit dépasser l'Elo de départ, et la date être à venir."}
        </p>
        {error && <p role="alert" className="text-destructive">{error}</p>}
        <button className="btn btn-primary" disabled={!valid || saving}>{saving ? 'Création…' : "Créer l'objectif"}</button>
      </form>
    </Dialog>
  );
}

export default function GoalsPage() {
  const username = useParams()?.username as string;
  const { data: session, status } = useSession();
  const isOwn = !!username && session?.user?.chesscom_username?.toLowerCase() === username.toLowerCase();

  const { goals, loading: goalsLoading, error: goalsError, createGoal, updateGoal, deleteGoal } = useGoalsOffline();
  const { data: stats, loading: statsLoading } = useCachedFetch<PlayerStats>(
    isOwn ? `${playerUrl(username)}/stats` : null,
    username
  );
  const [games, setGames] = useState<PlayedGame[]>([]);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<Goal | null>(null);

  const active = goals.filter((goal) => goal.status === 'active');
  const finished = goals.filter((goal) => goal.status !== 'active');
  const ratingOf = (mode: string) => stats?.[`chess_${mode}`]?.last?.rating;

  // Parties jouées depuis le plus ancien objectif en cours, pour tracer la vraie courbe
  const oldest = active.length ? Math.min(...active.map((goal) => new Date(goal.createdAt).getTime())) : null;
  useEffect(() => {
    if (!isOwn || oldest === null) return;
    let cancelled = false;
    fetchRecentGames(username, { since: oldest, maxMonths: 24 })
      .then((list) => !cancelled && setGames(list))
      .catch(() => {}); // hors ligne : la carte reste lisible sans l'historique
    return () => {
      cancelled = true;
    };
  }, [isOwn, username, oldest]);

  if (status === 'loading' || (isOwn && (goalsLoading || statsLoading))) {
    return <Loading>Chargement des objectifs…</Loading>;
  }

  if (!isOwn) {
    return (
      <div className="page">
        <PageHead title="Goals" />
        <Notice
          title="Les objectifs sont privés"
          action={
            session?.user?.chesscom_username ? (
              <Link className="btn btn-primary" href={`/chesscom/user/${session.user.chesscom_username}/goals`}>Voir mes objectifs</Link>
            ) : (
              <Link className="btn btn-primary" href="/auth/signin">Se connecter</Link>
            )
          }
        >
          Tu ne peux voir que tes propres objectifs.
        </Notice>
      </div>
    );
  }

  return (
    <div className="page">
      <PageHead
        title="Goals"
        action={
          <button type="button" className="btn btn-primary" onClick={() => setCreating(true)}>
            <Plus className="h-5 w-5" />Nouvel objectif
          </button>
        }
      >
        Un Elo, une date. Le repère sur la barre montre où tu devrais en être aujourd&apos;hui.
      </PageHead>

      {goalsError && <p role="alert" className="text-destructive">Tes objectifs n&apos;ont pas pu être chargés. Recharge la page.</p>}

      {active.length === 0 && !goalsError && (
        <Notice
          title="Aucun objectif en cours"
          action={<button type="button" className="btn btn-primary" onClick={() => setCreating(true)}>Créer un objectif</button>}
        >
          Choisis une cadence et un Elo à atteindre, V-Chess calcule le rythme à tenir.
        </Notice>
      )}

      {active.map((goal) => (
        <GoalCard
          key={goal.id}
          goal={goal}
          current={ratingOf(goal.gameMode) ?? goal.startRating}
          games={games}
          onDone={() => updateGoal(goal.id, { status: 'completed' })}
          onDelete={() => setDeleting(goal)}
        />
      ))}

      {finished.length > 0 && (
        <Panel title="Terminés">
          <ul className="divided">
            {finished.map((goal) => (
              <li key={goal.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span className="flex items-center gap-2.5">
                  <TimeClassIcon timeClass={goal.gameMode} />
                  <b>{TIME_CLASSES[goal.gameMode] ?? goal.gameMode} {goal.targetRating}</b>
                </span>
                <span className="flex">
                  <button type="button" className="btn btn-ghost" onClick={() => updateGoal(goal.id, { status: 'active' })}>Réactiver</button>
                  <button type="button" className="btn btn-ghost !px-3" aria-label="Supprimer cet objectif" onClick={() => setDeleting(goal)}>
                    <Trash className="h-5 w-5" />
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      {creating && (
        <NewGoalDialog
          ratingOf={ratingOf}
          onClose={() => setCreating(false)}
          onCreate={async (draft) => {
            await createGoal(draft);
          }}
        />
      )}

      {deleting && (
        <Dialog title="Supprimer cet objectif ?" onClose={() => setDeleting(null)}>
          <p>{TIME_CLASSES[deleting.gameMode]}, atteindre {deleting.targetRating}. Cette action est définitive.</p>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                deleteGoal(deleting.id);
                setDeleting(null);
              }}
            >
              Supprimer
            </button>
            <button type="button" className="btn" onClick={() => setDeleting(null)}>Annuler</button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
