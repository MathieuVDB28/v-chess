'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Loading, Notice, OutcomeBar, OutcomeLegend, PageHead, Panel, Segmented } from '@/app/components/ui';
import { FormStrip, GameList } from '@/app/components/ui/games';
import {
  TIME_CLASSES,
  fetchArchive,
  fetchArchives,
  fetchRecentGames,
  longestStreak,
  percent,
  tally,
  type PlayedGame,
} from '@/lib/chess/games';

const PAGE_SIZE = 10;

function ColorPanel({ games, white }: { games: PlayedGame[]; white: boolean }) {
  const results = tally(games.filter((game) => game.isWhite === white));
  return (
    <Panel
      title={white ? 'Avec les blancs' : 'Avec les noirs'}
      action={<i className={`piece !h-5 !w-5 ${white ? '' : 'piece-black'}`} />}
    >
      {results.total === 0 ? (
        <p className="text-muted-foreground">Aucune partie.</p>
      ) : (
        <>
          <div className="flex items-end justify-between gap-2">
            <span className="figure text-[34px]">{percent(results.wins, results.total)} %</span>
            <span className="hint">{results.wins} victoires sur {results.total}</span>
          </div>
          <OutcomeBar tally={results} />
        </>
      )}
    </Panel>
  );
}

export default function ComparePage() {
  const username = useParams()?.username as string;
  const name = decodeURIComponent(username ?? '');
  const [query, setQuery] = useState('');
  const [opponent, setOpponent] = useState('');
  const [games, setGames] = useState<PlayedGame[] | null>(null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [frequent, setFrequent] = useState<string[]>([]);
  const search = useRef(0); // seule la dernière recherche lancée met à jour la page

  // Propose les adversaires croisés le plus souvent récemment
  useEffect(() => {
    if (!username) return;
    let cancelled = false;
    fetchRecentGames(username, { count: 64, maxMonths: 6 })
      .then((recent) => {
        if (cancelled) return;
        const counts = new Map<string, number>();
        for (const game of recent) counts.set(game.opponent, (counts.get(game.opponent) ?? 0) + 1);
        const top = Array.from(counts).filter(([, count]) => count > 1).sort((a, b) => b[1] - a[1]);
        setFrequent(top.slice(0, 3).map(([opponentName]) => opponentName));
      })
      .catch(() => {}); // simple suggestion : on s'en passe en cas d'erreur
    return () => {
      cancelled = true;
      search.current++;
    };
  }, [username]);

  const compare = async (target: string) => {
    const wanted = target.trim();
    if (!wanted) return;
    const id = ++search.current;
    setQuery(wanted);
    setError(null);
    setGames(null);
    setFilter('all');
    setPage(1);
    setProgress({ done: 0, total: 0 });

    try {
      const archives = await fetchArchives(username);
      let found: PlayedGame[] = [];
      for (let index = 0; index < archives.length; index++) {
        const month = await fetchArchive(archives[index], username);
        if (search.current !== id) return;
        found = found.concat(month.filter((game) => game.opponent.toLowerCase() === wanted.toLowerCase()));
        setProgress({ done: index + 1, total: archives.length });
      }
      if (search.current !== id) return;
      setOpponent(found[0]?.opponent ?? wanted);
      setGames(found);
    } catch (err) {
      if (search.current === id) setError(err instanceof Error ? err.message : 'La recherche a échoué');
    } finally {
      if (search.current === id) setProgress(null);
    }
  };

  const filters = useMemo(() => {
    const all = games ?? [];
    const options = [{ value: 'all', label: `Toutes (${all.length})` }];
    for (const [value, label] of Object.entries(TIME_CLASSES)) {
      const count = all.filter((game) => game.timeClass === value).length;
      if (count) options.push({ value, label: `${label} (${count})` });
    }
    return options;
  }, [games]);

  const shown = useMemo(
    () => (games ?? []).filter((game) => filter === 'all' || game.timeClass === filter),
    [games, filter]
  );
  const results = tally(shown);
  const pages = Math.ceil(shown.length / PAGE_SIZE);
  const history = [...shown].reverse().slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="page">
      <PageHead title="Compare">Le score exact entre {name} et n&apos;importe quel joueur.</PageHead>

      <form
        className="flex gap-2.5"
        onSubmit={(event) => {
          event.preventDefault();
          compare(query);
        }}
      >
        <input
          className="input"
          aria-label="Pseudo de l'adversaire"
          placeholder="Pseudo de l'adversaire"
          autoCapitalize="none"
          autoCorrect="off"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <button className="btn btn-primary" disabled={!query.trim() || progress !== null}>Comparer</button>
      </form>

      {frequent.length > 0 && (
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="hint">Adversaires fréquents</span>
          {frequent.map((opponentName) => (
            <button key={opponentName} type="button" className="btn text-sm" disabled={progress !== null} onClick={() => compare(opponentName)}>
              {opponentName}
            </button>
          ))}
        </div>
      )}

      {error && <Notice title={error}>Réessaie dans un instant.</Notice>}

      {progress && (
        <Loading>
          {progress.total ? `Recherche des parties, mois ${progress.done} sur ${progress.total}` : 'Recherche des parties…'}
        </Loading>
      )}

      {!progress && !error && games === null && (
        <Notice title="Choisis un adversaire">
          V-Chess retrouve toutes les parties jouées entre vous et compte les victoires de chacun.
        </Notice>
      )}

      {games?.length === 0 && (
        <Notice title={`Aucune partie contre ${opponent}`}>Vérifie le pseudo, ou essaie un autre joueur.</Notice>
      )}

      {games && games.length > 0 && (
        <>
          <section className="versus jade">
            <div className="min-w-0">
              <div className="break-words text-[clamp(15px,2vw,20px)] font-semibold">{name}</div>
              <div className="figure">{results.wins}</div>
              <div className="hint">victoire{results.wins > 1 ? 's' : ''}</div>
            </div>
            <div className="hint text-center">
              <div>{results.total} partie{results.total > 1 ? 's' : ''}</div>
              <div>{results.draws} nulle{results.draws > 1 ? 's' : ''}</div>
            </div>
            <div className="min-w-0">
              <Link href={`/chesscom/user/${opponent}`} className="break-words text-[clamp(15px,2vw,20px)] font-semibold underline underline-offset-4">
                {opponent}
              </Link>
              <div className="figure">{results.losses}</div>
              <div className="hint">victoire{results.losses > 1 ? 's' : ''}</div>
            </div>
          </section>

          <Segmented
            label="Cadence"
            options={filters}
            value={filter}
            onChange={(value) => {
              setFilter(value);
              setPage(1);
            }}
          />

          <Panel title="Le match, partie après partie">
            <FormStrip games={shown} />
            <OutcomeLegend />
            <dl className="facts">
              <div><dt>Taux de victoire</dt><dd>{percent(results.wins, results.total)} %</dd></div>
              <div>
                <dt>Victoires par défaite</dt>
                <dd>{results.losses ? (results.wins / results.losses).toFixed(2).replace('.', ',') : results.wins ? '∞' : '0'}</dd>
              </div>
              <div><dt>Victoires de suite</dt><dd>{longestStreak(shown, 'win')}</dd></div>
              <div><dt>Défaites de suite</dt><dd>{longestStreak(shown, 'loss')}</dd></div>
            </dl>
          </Panel>

          <div className="grid gap-[18px] md:grid-cols-2">
            <ColorPanel games={shown} white />
            <ColorPanel games={shown} white={false} />
          </div>

          <Panel title="Historique">
            <GameList games={history} />
            {pages > 1 && (
              <div className="flex items-center justify-between gap-2.5">
                <button type="button" className="btn" disabled={page === 1} onClick={() => setPage(page - 1)}>Précédent</button>
                <span className="text-muted-foreground">Page {page} sur {pages}</span>
                <button type="button" className="btn" disabled={page === pages} onClick={() => setPage(page + 1)}>Suivant</button>
              </div>
            )}
          </Panel>
        </>
      )}
    </div>
  );
}
