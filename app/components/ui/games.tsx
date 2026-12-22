import Link from 'next/link';
import { Clock, Flash, Rocket, SunLight } from 'iconoir-react';
import { TIME_CLASSES, formatDate, type Outcome, type PlayedGame } from '@/lib/chess/games';

export const POINT: Record<Outcome, string> = { win: '1', draw: '½', loss: '0' };
export const OUTCOME_LABEL: Record<Outcome, string> = { win: 'Victoire', draw: 'Nulle', loss: 'Défaite' };

// Noms de classes écrits en entier : Tailwind retire celles qu'il ne trouve pas telles quelles dans le code
const TILE: Record<Outcome, string> = { win: 'tile-win', draw: 'tile-draw', loss: 'tile-loss' };
export const SQUARE: Record<Outcome, string> = { win: 'square-win', draw: 'square-draw', loss: 'square-loss' };

const ICONS: Record<string, typeof Rocket> = { bullet: Rocket, blitz: Flash, rapid: Clock, daily: SunLight };

export function TimeClassIcon({ timeClass }: { timeClass: string }) {
  const Icon = ICONS[timeClass] ?? Clock;
  return <Icon className="h-5 w-5 flex-none" aria-hidden="true" />;
}

export function Tile({ outcome, small, title }: { outcome: Outcome; small?: boolean; title?: string }) {
  return (
    <span className={`tile ${TILE[outcome]} ${small ? 'tile-small' : ''}`} title={title ?? OUTCOME_LABEL[outcome]}>
      {POINT[outcome]}
    </span>
  );
}

export function Strip({ games }: { games: PlayedGame[] }) {
  return (
    <div className="flex flex-wrap gap-[3px]">
      {games.map((game) => (
        <Tile key={game.url} outcome={game.outcome} small title={`${game.opponent}, ${formatDate(game.endTime)}`} />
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

// Échiquier d'illustration (accueil, connexion) : ce ne sont pas de vraies parties
const DEMO = Array.from('1000½0111010100000111111101000111000110110001111100½100111101011');

export function DemoBoard() {
  return (
    <div className="board" aria-hidden="true">
      {DEMO.map((cell, index) => (
        <span key={index} className={`square ${SQUARE[cell === '1' ? 'win' : cell === '0' ? 'loss' : 'draw']}`}>
          {cell}
        </span>
      ))}
    </div>
  );
}
