'use client';

import Link from 'next/link';
import { useSession } from 'next-auth/react';
import Logo from '@/app/components/ui/Logo';

/** En-tête des pages publiques. */
export default function Navbar({ onJade = false }: { onJade?: boolean }) {
  const { status } = useSession();
  const signedIn = status === 'authenticated';

  return (
    <header className="flex items-center justify-between gap-3 px-[max(5vw,16px)] py-4">
      <Logo onJade={onJade} />
      <Link href={signedIn ? '/account' : '/auth/signin'} className={`btn ${onJade ? 'btn-outline' : 'btn-ghost'}`}>
        {signedIn ? 'Mon compte' : 'Se connecter'}
      </Link>
    </header>
  );
}
