'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import { Loading, Notice, PageHead, Panel } from '@/app/components/ui';

interface LichessUser {
  username: string;
  perfs?: Record<string, { games: number; rating?: number }>;
}

const NAMES: Record<string, string> = {
  ultraBullet: 'UltraBullet',
  bullet: 'Bullet',
  blitz: 'Blitz',
  rapid: 'Rapid',
  classical: 'Classique',
  correspondence: 'Correspondance',
  puzzle: 'Puzzles',
};

export default function LichessUserPage() {
  const username = useParams()?.username as string;
  const [user, setUser] = useState<LichessUser | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!username) return;
    let cancelled = false;
    fetch(`https://lichess.org/api/user/${username}`)
      .then((response) => {
        if (!response.ok) throw new Error(response.status === 404 ? 'Joueur introuvable sur Lichess' : 'Lichess ne répond pas');
        return response.json();
      })
      .then((data) => !cancelled && setUser(data))
      .catch((err: Error) => !cancelled && setError(err.message));
    return () => {
      cancelled = true;
    };
  }, [username]);

  if (error) return <div className="page"><Notice title={error}>Vérifie le pseudo et réessaie.</Notice></div>;
  if (!user) return <Loading>Chargement du profil…</Loading>;

  const perfs = Object.entries(user.perfs ?? {}).filter(([, perf]) => perf.rating !== undefined && perf.games > 0);

  return (
    <div className="page">
      <PageHead title={user.username} action={<Image src="/img/lichess_logo.png" alt="Lichess" width={44} height={44} />}>
        Classements Lichess. Compare, Goals et Stats arrivent plus tard pour Lichess.
      </PageHead>
      {perfs.length === 0 ? (
        <Notice title="Aucune partie classée" />
      ) : (
        <div className="grid grid-cols-2 gap-[18px] lg:grid-cols-4">
          {perfs.map(([key, perf]) => (
            <Panel key={key} title={NAMES[key] ?? key}>
              <span className="figure text-[34px]">{perf.rating}</span>
              <span className="hint">{perf.games} parties</span>
            </Panel>
          ))}
        </div>
      )}
    </div>
  );
}
