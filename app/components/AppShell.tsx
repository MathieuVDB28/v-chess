'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { useParams, usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { ArcheryMatch, Book, Brain, GraduationCap, HelpCircle, Reports, TriangleFlag, User, UserCircle } from 'iconoir-react';
import Logo from '@/app/components/ui/Logo';
import { FEATURES } from '@/lib/features';

const TABS = [
  { path: '', label: 'User', icon: User, visible: true },
  { path: '/compare', label: 'Compare', icon: ArcheryMatch, visible: true },
  { path: '/goals', label: 'Goals', icon: TriangleFlag, visible: true },
  { path: '/stats', label: 'Stats', icon: Reports, visible: true },
  { path: '/insights', label: 'AI Coach', icon: Brain, visible: FEATURES.aiCoach },
  { path: '/openings', label: 'Openings', icon: Book, visible: FEATURES.openings },
  { path: '/curriculum', label: 'Curriculum', icon: GraduationCap, visible: FEATURES.curriculum },
];

/** Cadre de l'application : menu latéral sur ordinateur, onglets en bas sur mobile. */
export default function AppShell({ children }: { children: ReactNode }) {
  const params = useParams();
  const pathname = usePathname() ?? '';
  const { data: session, status } = useSession();

  const isLichess = pathname.startsWith('/lichess/');
  const username = (params?.username as string | undefined) ?? session?.user?.chesscom_username;
  const base = `/${isLichess ? 'lichess' : 'chesscom'}/user/${username}`;
  const accountLink = status === 'authenticated' ? '/account' : '/auth/signin';

  // Côté Lichess, seul le profil existe pour l'instant
  const tabs = username ? TABS.filter((tab) => tab.visible && (!isLichess || tab.path === '')) : [];
  const isActive = (path: string) =>
    path === '' ? pathname === base || pathname === `${base}/games` : pathname === base + path;

  const links = tabs.map(({ path, label, icon: Icon }) => (
    <Link key={path} href={base + path} aria-current={isActive(path) ? 'page' : undefined}>
      <Icon className="h-5 w-5" aria-hidden="true" />
      <span>{label}</span>
    </Link>
  ));

  return (
    <div className="shell">
      <aside className="rail">
        <Logo />
        <nav aria-label="Principal">{links}</nav>
        <nav aria-label="Compte" className="mt-auto">
          <Link href={accountLink} aria-current={pathname === '/account' ? 'page' : undefined}>
            <UserCircle className="h-5 w-5" aria-hidden="true" />
            {status === 'authenticated' ? 'Mon compte' : 'Se connecter'}
          </Link>
          <Link href="/contact">
            <HelpCircle className="h-5 w-5" aria-hidden="true" />
            Contact
          </Link>
        </nav>
      </aside>

      <header className="mobile-bar">
        <Logo />
        <div className="flex">
          <Link href="/contact" aria-label="Contact" className="grid h-11 w-11 place-items-center">
            <HelpCircle className="h-5 w-5" />
          </Link>
          <Link href={accountLink} aria-label={status === 'authenticated' ? 'Mon compte' : 'Se connecter'} className="grid h-11 w-11 place-items-center">
            <UserCircle className="h-5 w-5" />
          </Link>
        </div>
      </header>

      <main className="min-w-0">{children}</main>

      {links.length > 0 && <nav className="tab-bar" aria-label="Onglets">{links}</nav>}
    </div>
  );
}
