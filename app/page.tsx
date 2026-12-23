'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Navbar from '@/app/components/Navbar';
import Footer from '@/app/components/Footer';
import { playerUrl } from '@/lib/chess/games';

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Une personne connectée arrive directement sur son profil
  useEffect(() => {
    if (status === 'authenticated' && session?.user?.chesscom_username) {
      router.push(`/chesscom/user/${session.user.chesscom_username}`);
    }
  }, [status, session, router]);

  const search = async (event: React.FormEvent) => {
    event.preventDefault();
    const wanted = username.trim();
    if (!wanted) return;
    setChecking(true);
    setError(null);
    try {
      const response = await fetch(playerUrl(wanted));
      if (response.ok) {
        router.push(`/chesscom/user/${encodeURIComponent(wanted)}`);
        return;
      }
      setError(response.status === 404 ? `Aucun joueur « ${wanted} » sur Chess.com.` : 'Chess.com ne répond pas, réessaie dans un instant.');
    } catch {
      setError('Chess.com ne répond pas, réessaie dans un instant.');
    }
    setChecking(false);
  };

  return (
    <>
      <div className="landing">
        <Image src="/img/auth-chess.webp" alt="" fill priority sizes="(max-width: 760px) 100vw, 60vw" className="landing-image" />
        <Navbar onJade />
        <section className="landing-hero">
          <div className="grid max-w-[600px] content-center gap-6 pb-9 pr-4 pt-5 md:pb-16 md:pr-0 md:pt-10">
            <h1 className="title">Vois enfin si tu progresses aux échecs</h1>
            <p className="max-w-[46ch] text-lg text-[color:var(--on-jade-muted)]">
              V-Chess lit tes parties Chess.com et les transforme en courbes, en face-à-face et en objectifs à tenir.
            </p>
            <div id="search" className="grid gap-3 rounded-[22px] bg-white/10 p-4">
              <div className="flex flex-wrap gap-2 text-[14.5px] font-semibold">
                <span className="flex min-h-11 items-center gap-2 rounded-full bg-white pl-2 pr-3.5 text-[#0b1512]">
                  <Image src="/img/chesscom_logo.png" alt="" width={26} height={26} />Chess.com
                </span>
                <span className="flex min-h-11 items-center gap-2 rounded-full border border-white/30 pl-2 pr-3.5 opacity-70">
                  <Image src="/img/lichess_logo.png" alt="" width={24} height={26} />Lichess, bientôt
                </span>
              </div>
              <form className="flex flex-wrap gap-2.5 sm:flex-nowrap" onSubmit={search}>
                <input
                  className="input"
                  aria-label="Pseudo Chess.com"
                  placeholder="Pseudo Chess.com"
                  autoCapitalize="none"
                  autoCorrect="off"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                />
                <button className="btn btn-light w-full sm:w-auto" disabled={checking}>{checking ? 'Recherche…' : 'Analyser'}</button>
              </form>
              {error && <p role="alert" className="font-semibold">{error}</p>}
            </div>
            <p className="hint">Gratuit. <Link className="text-white underline underline-offset-4" href="/auth/signup">Créer un compte</Link></p>
          </div>
        </section>
      </div>

      <main className="mx-auto grid max-w-[1212px] gap-[clamp(36px,5vw,64px)] px-4 py-[clamp(40px,6vw,80px)]">
        <Feature title="Ta courbe Elo, partie par partie" text="Évolution par cadence, projection à 7 jours, paliers franchis, heures où tu joues le mieux.">
          <div className="panel" aria-hidden="true">
            <svg viewBox="0 0 560 180" className="w-full" fill="none">
              {[30, 80, 130].map((y) => <path key={y} d={`M0 ${y}H560`} stroke="hsl(var(--border))" />)}
              <path d={`${CURVE}V180H0Z`} fill="var(--win)" opacity="0.13" />
              <path d={CURVE} stroke="var(--win)" strokeWidth="3" strokeLinejoin="round" />
              <path d="M480 38L560 24" stroke="hsl(var(--foreground))" strokeWidth="3" strokeDasharray="7 6" />
              <circle cx="372" cy="62" r="7" fill="var(--gold)" stroke="hsl(var(--card))" strokeWidth="3" />
            </svg>
          </div>
        </Feature>
        <Feature title="Le vrai score contre tes rivaux" text="Entre un pseudo : V-Chess retrouve toutes vos parties et compte les victoires de chacun.">
          <div className="versus jade" aria-hidden="true">
            <div><div className="font-semibold">Toi</div><div className="figure">12</div><div className="hint">victoires</div></div>
            <div className="hint text-center"><div>24 parties</div><div>3 nulles</div></div>
            <div><div className="font-semibold">Ton rival</div><div className="figure">9</div><div className="hint">victoires</div></div>
          </div>
        </Feature>
        <Feature title="Un objectif, une date, un cap" text="Fixe un Elo à atteindre. Tu vois chaque jour si tu es en avance ou en retard sur ton rythme.">
          <div className="panel" aria-hidden="true">
            <div className="track">
              <span className="track-fill" style={{ width: '69%' }} />
              <span className="track-mark" style={{ left: '60%' }} />
              <span className="track-label !text-foreground" style={{ bottom: 24, left: '60%', transform: 'translateX(-50%)' }}>Aujourd&apos;hui, vise 1320</span>
              <span className="track-label" style={{ top: 22, left: 0 }}>Départ 1260</span>
              <span className="track-label" style={{ top: 22, right: 0 }}>Objectif 1360</span>
            </div>
          </div>
        </Feature>
      </main>

      <section className="jade px-[max(5vw,16px)] py-[clamp(40px,6vw,80px)]">
        <div className="mx-auto grid max-w-[1180px] justify-items-start gap-5">
          <h2 className="title">Prêt à suivre ta progression ?</h2>
          <Link className="btn btn-light" href="/auth/signup">Créer un compte gratuit</Link>
        </div>
      </section>
      <Footer />
    </>
  );
}

const CURVE = 'M0 140L40 128L70 134L110 104L150 118L190 92L230 100L262 74L300 86L340 70L372 62L410 72L446 46L480 38';

function Feature({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <div className="feature">
      <div>
        <h2 className="heading !text-[clamp(24px,3vw,34px)]">{title}</h2>
        <p className="mt-2.5 max-w-[46ch] text-muted-foreground">{text}</p>
      </div>
      {children}
    </div>
  );
}
