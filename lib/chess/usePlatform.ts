import { useParams, usePathname } from 'next/navigation';
import type { Platform } from './games';

/** Joueur et plateforme de la page, lus dans l'adresse. */
export function usePlatform(): { platform: Platform; username: string } {
  const username = decodeURIComponent((useParams()?.username as string | undefined) ?? '');
  const platform = usePathname()?.startsWith('/lichess/') ? 'lichess' : 'chesscom';
  return { platform, username };
}
