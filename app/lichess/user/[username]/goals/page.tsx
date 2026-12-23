'use client';

import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { Notice, PageHead } from '@/app/components/ui';

export default function LichessGoalsPage() {
  const { data: session } = useSession();
  const chesscom = session?.user?.chesscom_username;

  return (
    <div className="page">
      <PageHead title="Goals" />
      <Notice
        title="Pas encore d'objectifs Lichess"
        action={chesscom ? <Link className="btn btn-primary" href={`/chesscom/user/${chesscom}/goals`}>Voir mes objectifs Chess.com</Link> : undefined}
      >
        Les objectifs suivent ton Elo Chess.com pour l&apos;instant.
      </Notice>
    </div>
  );
}
