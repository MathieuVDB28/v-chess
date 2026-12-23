'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { useParams, usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { ArcheryMatch, Book, Brain, GraduationCap, HelpCircle, Reports, TriangleFlag, User, UserCircle } from 'iconoir-react';
import Logo from '@/app/components/ui/Logo';
import { FEATURES } from '@/lib/features';
import type { Platform } from '@/lib/chess/games';
import { PLATFORMS, profilePath } from '@/lib/chess/platform';

const TABS = [
  { path: '', label: 'User', icon: User, visible: true },
  { path: '/compare', label: 'Compare', icon: ArcheryMatch, visible: true },
  { path: '/goals', label: 'Goals', icon: TriangleFlag, visible: true },
  { path: '/stats', label: 'Stats', icon: Reports, visible: true },
  { path: '/insights', label: 'AI Coach', icon: Brain, visible: FEATURES.aiCoach, chesscomOnly: true },
  { path: '/openings', label: 'Openings', icon: Book, visible: FEATURES.openings, chesscomOnly: true },
  { path: '/curriculum', label: 'Curriculum', icon: GraduationCap, visible: FEATURES.curriculum, chesscomOnly: true },
];

/** Cadre de l'application : menu latéral sur ordinateur, onglets en bas sur mobile. */
export default function AppShell({ children }: { children: ReactNode }) {
  const username = useParams()?.username as string | undefined;
  const pathname = usePathname() ?? '';
  const { data: session, status } = useSession();

  const platform: Platform = pathname.startsWith('/lichess/') ? 'lichess' : 'chesscom';
  const accounts = { chesscom: session?.user?.chesscom_username, lichess: session?.user?.lichess_username };
  const player = username ? decodeURIComponent(username) : accounts.chesscom;
  const base = profilePath(platform, player ?? '');
  const accountLink = status === 'authenticated' ? '/account' : '/auth/signin';

  // Coach, ouvertures et curriculum n'existent que pour Chess.com
  const tabs = player ? TABS.filter((tab) => tab.visible && (platform === 'chesscom' || !tab.chesscomOnly)) : [];
  const isOwn = !!username && player?.toLowerCase() === accounts[platform]?.toLowerCase();
  const section = tabs.find((tab) => tab.path && pathname.endsWith(tab.path))?.path ?? '';

  const platformSwitch = isOwn && accounts.chesscom && accounts.lichess && (
    <nav className="segmented" aria-label="Plateforme">
      {(Object.keys(PLATFORMS) as Platform[]).map((value) => (
        <Link key={value} href={profilePath(value, accounts[value]!) + section} aria-current={value === platform ? 'page' : undefined}>
          {PLATFORMS[value]}
        </Link>
      ))}
    </nav>
  );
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
        {platformSwitch}
        <nav className="rail-links" aria-label="Principal">{links}</nav>
        {isOwn && platform === 'chesscom' && !accounts.lichess && (
          <Link href="/account" className="link px-3 text-sm">Ajouter mon compte Lichess</Link>
        )}
        <nav aria-label="Compte" className="rail-links mt-auto">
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

      <main className="min-w-0">
        {platformSwitch && <div className="platform-bar">{platformSwitch}</div>}
        {children}
      </main>

      {links.length > 0 && <nav className="tab-bar" aria-label="Onglets">{links}</nav>}
    </div>
  );
}
