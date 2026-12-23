'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Figure, Loading, Notice, PageHead } from '@/app/components/ui';
import { FormStrip, GameList } from '@/app/components/ui/games';
import { fetchArchive, fetchArchives, percent, tally, type PlayedGame } from '@/lib/chess/games';

function monthLabel(archive: string) {
  const [year, month] = archive.split('/').slice(-2).map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
}

export default function GamesPage() {
  const username = useParams()?.username as string;
  const [archives, setArchives] = useState<string[] | null>(null);
  const [archive, setArchive] = useState('');
  const [games, setGames] = useState<PlayedGame[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!username) return;
    let cancelled = false;
    fetchArchives(username)
      .then((list) => {
        if (cancelled) return;
        const latestFirst = [...list].reverse();
        setArchives(latestFirst);
        setArchive(latestFirst[0] ?? '');
      })
      .catch((err: Error) => !cancelled && setError(err.message));
    return () => {
      cancelled = true;
    };
  }, [username]);

  useEffect(() => {
    if (!archive) return;
    let cancelled = false;
    setGames(null);
    setError(null);
    fetchArchive(archive, username)
      .then((list) => !cancelled && setGames(list))
      .catch((err: Error) => !cancelled && setError(err.message));
    return () => {
      cancelled = true;
    };
  }, [archive, username]);

  const results = tally(games ?? []);

  return (
    <div className="page">
      <PageHead
        title="Parties"
        action={
          archives && archives.length > 0 ? (
            <label className="field" htmlFor="month">
              Mois
              <select id="month" className="input" value={archive} onChange={(event) => setArchive(event.target.value)}>
                {archives.map((url) => (
                  <option key={url} value={url}>{monthLabel(url)}</option>
                ))}
              </select>
            </label>
          ) : undefined
        }
      >
        Toutes les parties de {decodeURIComponent(username)}, mois par mois.
      </PageHead>

      {error ? (
        <Notice title={error}>Change de mois ou recharge la page.</Notice>
      ) : archives?.length === 0 ? (
        <Notice title="Aucune partie">Ce joueur n&apos;a pas encore joué sur Chess.com.</Notice>
      ) : games === null ? (
        <Loading>Chargement des parties…</Loading>
      ) : (
        <>
          <section className="figures">
            <Figure label="Parties" value={results.total} />
            <Figure label="Victoires" value={results.wins} />
            <Figure label="Défaites" value={results.losses} />
            <Figure label="Taux de victoire" value={`${percent(results.wins, results.total)} %`} />
          </section>
          <section className="panel">
            <FormStrip games={games} />
            <GameList games={[...games].reverse()} />
          </section>
        </>
      )}

      <Link className="link justify-self-start" href={`/chesscom/user/${username}`}>Retour au profil</Link>
    </div>
  );
}
