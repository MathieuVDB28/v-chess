'use client';

import type { OpeningStats } from '@/types/stats';

interface OpeningStatsSectionProps {
  openingStats: OpeningStats[];
}

export default function OpeningStatsSection({ openingStats }: OpeningStatsSectionProps) {
  if (openingStats.length === 0) return null;

  return (
    <div className="bg-card/50 backdrop-blur-sm border border-primary/10 rounded-xl p-6 mb-8">
      <h2 className="text-2xl font-bold text-foreground mb-6">Ouvertures les Plus Jouees</h2>
      <div className="space-y-4">
        {openingStats.map((opening, index) => (
          <div key={opening.name} className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-8 h-8 bg-primary/10 rounded-lg">
                  <span className="text-sm font-bold text-primary">#{index + 1}</span>
                </div>
                <div>
                  <div className="text-foreground font-medium">{opening.name}</div>
                  <div className="text-xs text-foreground/60">
                    {opening.count} partie{opening.count > 1 ? 's' : ''} •{' '}
                    {opening.wins}V - {opening.losses}D - {opening.draws}N
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-primary">
                  {opening.winRate.toFixed(1)}%
                </div>
                <div className="text-xs text-foreground/40">victoires</div>
              </div>
            </div>
            <div className="relative h-2 bg-background/50 rounded-full overflow-hidden">
              <div
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-primary to-primary/70 transition-all duration-1000"
                style={{ width: `${opening.winRate}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
