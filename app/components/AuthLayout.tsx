import type { ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Logo from '@/app/components/ui/Logo';

/** Mise en page commune à la connexion et à l'inscription. */
export default function AuthLayout({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <div className="auth">
      <div className="auth-side">
        <Image src="/img/auth-chess.webp" alt="" fill sizes="(max-width: 760px) 1px, 50vw" className="auth-image" />
        <Logo onJade />
        <p>Tes stats, tes rivaux et tes objectifs au même endroit.</p>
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
