'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Rook } from '@/app/components/ui/Logo';

export default function WorkInProgress() {
  const router = useRouter();

  return (
    <main className="grid min-h-screen place-items-center px-4 py-8">
      <div className="grid max-w-[480px] gap-[18px]">
        <Rook className="h-16 w-16 rounded-2xl bg-[#00915e] text-white" />
        <h1 className="title">Page en travaux</h1>
        <p className="text-muted-foreground">Cette page n&apos;est pas encore prête. Reviens bientôt.</p>
        <div className="flex flex-wrap gap-2.5">
          <button type="button" className="btn btn-primary" onClick={() => router.back()}>Revenir en arrière</button>
          <Link className="btn" href="/">Accueil</Link>
        </div>
      </div>
    </main>
  );
}
