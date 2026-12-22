import type { ReactNode } from 'react';
import Link from 'next/link';
import Logo from '@/app/components/ui/Logo';
import { DemoBoard } from '@/app/components/ui/games';

/** Mise en page commune à la connexion et à l'inscription. */
export default function AuthLayout({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <div className="auth">
      <div className="auth-side jade">
        <Logo onJade />
        <p className="max-w-[26ch] text-xl">1 pour une victoire, ½ pour une nulle, 0 pour une défaite. Chaque case est une partie.</p>
        <DemoBoard />
      </div>
      <main className="grid place-content-center justify-items-center px-4 py-9 [grid-template-columns:minmax(0,420px)]">
        <div className="grid w-full gap-[22px]">
          <div>
            <h1 className="title">{title}</h1>
            <p className="mt-2 text-muted-foreground">{intro}</p>
          </div>
          {children}
          <Link className="link" href="/">Retour à l&apos;accueil</Link>
        </div>
      </main>
    </div>
  );
}
