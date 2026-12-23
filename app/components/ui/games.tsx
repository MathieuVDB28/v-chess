import Link from 'next/link';
import { Clock, Flash, Rocket, SunLight } from 'iconoir-react';
import { TIME_CLASSES, describeTally, formatDate, tally, type Outcome, type PlayedGame } from '@/lib/chess/games';

const LETTER: Record<Outcome, string> = { win: 'V', draw: 'N', loss: 'D' };
export const OUTCOME_LABEL: Record<Outcome, string> = { win: 'Victoire', draw: 'Nulle', loss: 'Défaite' };

// Noms de classes écrits en entier : Tailwind retire celles qu'il ne trouve pas telles quelles dans le code
const TILE: Record<Outcome, string> = { win: 'tile-win', draw: 'tile-draw', loss: 'tile-loss' };
const BAR: Record<Outcome, string> = { win: 'form-win', draw: 'form-draw', loss: 'form-loss' };

const ICONS: Record<string, typeof Rocket> = { bullet: Rocket, blitz: Flash, rapid: Clock, daily: SunLight };

export function TimeClassIcon({ timeClass }: { timeClass: string }) {
  const Icon = ICONS[timeClass] ?? Clock;
  return <Icon className="h-5 w-5 flex-none" aria-hidden="true" />;
}

function Tile({ outcome }: { outcome: Outcome }) {
  return (
    <span className={`tile ${TILE[outcome]}`} title={OUTCOME_LABEL[outcome]}>
      {LETTER[outcome]}
    </span>
  );
}

/** Suite de résultats : barre vers le haut pour une victoire, vers le bas pour une défaite. */
export function FormStrip({ games }: { games: PlayedGame[] }) {
  return (
    <div className="form-strip" role="img" aria-label={describeTally(tally(games))}>
      {games.map((game) => (
        <span key={game.url} title={`${OUTCOME_LABEL[game.outcome]} contre ${game.opponent}, ${formatDate(game.endTime)}`}>
          <i className={BAR[game.outcome]} />
        </span>
      ))}
    </div>
  );
}

export function GameList({ games }: { games: PlayedGame[] }) {
  return (
    <ul className="divided">
      {games.map((game) => (
        <li key={game.url} className="grid grid-cols-[44px_minmax(0,1fr)_auto] items-center gap-3.5 py-3">
          <Tile outcome={game.outcome} />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-1.5">
              <i className={`piece ${game.isWhite ? '' : 'piece-black'}`} title={game.isWhite ? 'Blancs' : 'Noirs'} />
              <Link href={`/chesscom/user/${game.opponent}`} className="min-w-0 break-words font-semibold hover:text-primary">
                {game.opponent}
              </Link>
              <span className="text-muted-foreground">{game.opponentRating}</span>
            </div>
            <div className="hint">
              {OUTCOME_LABEL[game.outcome]} {game.reason}, {TIME_CLASSES[game.timeClass] ?? game.timeClass},{' '}
              {formatDate(game.endTime)}
            </div>
          </div>
          <a className="btn btn-ghost" href={game.url} target="_blank" rel="noopener noreferrer" aria-label={`Voir la partie contre ${game.opponent} sur Chess.com`}>
            Voir
          </a>
        </li>
      ))}
    </ul>
  );
}
