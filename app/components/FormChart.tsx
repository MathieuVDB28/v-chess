'use client';

import { useState } from 'react';
import { OUTCOME_LABEL } from '@/app/components/ui/games';
import { describeTally, formatDate, tally, timeClassLabel, type Outcome, type PlayedGame } from '@/lib/chess/games';

const BAR: Record<Outcome, string> = { win: 'form-win', draw: 'form-draw', loss: 'form-loss' };

/**
 * Courbe Elo des dernières parties et, sous chaque point, le résultat :
 * barre vers le haut pour une victoire, vers le bas pour une défaite.
 */
export default function FormChart({ games }: { games: PlayedGame[] }) {
  const [active, setActive] = useState<number | null>(null);

  const ratings = games.map((game) => game.rating);
  const low = Math.min(...ratings);
  const high = Math.max(...ratings);
  const x = (index: number) => ((index + 0.5) / games.length) * 100;
  const y = (rating: number) => (high === low ? 50 : 8 + ((high - rating) / (high - low)) * 84);

  const line = games.map((game, index) => `${index ? 'L' : 'M'}${x(index).toFixed(2)} ${y(game.rating).toFixed(2)}`).join('');
  const shown = active ?? games.length - 1;
  const game = games[active ?? -1];

  return (
    <div className="grid gap-3">
      <div className="min-h-[48px]" aria-live="polite">
        {game ? (
          <>
            <b className="block truncate">{OUTCOME_LABEL[game.outcome]} contre {game.opponent} ({game.opponentRating})</b>
            <span className="hint">
              {formatDate(game.endTime, { day: 'numeric', month: 'short' })}, Elo {game.rating}.{' '}
              <a className="underline underline-offset-2" href={game.url} target="_blank" rel="noopener noreferrer">Voir la partie</a>
            </span>
          </>
        ) : (
          <>
            <b className="block">{describeTally(tally(games))}</b>
            <span className="hint">
              {games.length} dernières parties en {timeClassLabel(games[0].timeClass, games[0].platform)}. Touche la courbe pour les détails.
            </span>
          </>
        )}
      </div>

      <div className="form-chart" onPointerLeave={(event) => event.pointerType === 'mouse' && setActive(null)}>
        <div className="form-curve">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="form-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#4be3a4" stopOpacity="0.38" />
                <stop offset="1" stopColor="#4be3a4" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={`${line}L${x(games.length - 1)} 100L${x(0)} 100Z`} fill="url(#form-fill)" />
            <path d={line} fill="none" stroke="#7df0bf" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>
          <span className="form-dot" style={{ left: `${x(shown)}%`, top: `${y(games[shown].rating)}%` }} />
        </div>
        <div className="form-bars" aria-hidden="true">
          {games.map((item, index) => (
            <span key={item.url} data-active={index === active || undefined}><i className={BAR[item.outcome]} /></span>
          ))}
        </div>
        <div className="form-hits">
          {games.map((item, index) => (
            <button
              key={item.url}
              type="button"
              aria-label={`${OUTCOME_LABEL[item.outcome]} contre ${item.opponent}, ${formatDate(item.endTime)}, Elo ${item.rating}`}
              onPointerEnter={(event) => event.pointerType === 'mouse' && setActive(index)}
              onFocus={() => setActive(index)}
              onClick={() => setActive(index)}
            />
          ))}
        </div>
      </div>

      <div className="hint flex justify-between">
        <span>{formatDate(games[0].endTime, { day: 'numeric', month: 'short' })}</span>
        <span>{formatDate(games[games.length - 1].endTime, { day: 'numeric', month: 'short' })}</span>
      </div>
    </div>
  );
}
