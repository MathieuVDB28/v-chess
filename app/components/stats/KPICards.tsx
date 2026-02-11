'use client';

import {
  GraphUp,
  GraphDown,
  Star,
  Trophy,
  StatsReport,
  Percentage,
  StarSolid,
} from 'iconoir-react';
import type { Stats } from '@/types/stats';

interface KPICardsProps {
  stats: Stats;
}

export default function KPICards({ stats }: KPICardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {/* Current Rating */}
      <div className="bg-card/50 backdrop-blur-sm border border-primary/10 rounded-xl p-6 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300">
        <div className="flex items-center justify-between mb-2">
          <span className="text-foreground/60 text-sm">Rating Actuel</span>
          <Trophy className="w-5 h-5 text-primary" />
        </div>
        <div className="flex items-end gap-2">
          <span className="text-3xl font-bold text-foreground">{stats.currentRating}</span>
          <div
            className={`flex items-center gap-1 text-sm mb-1 ${
              stats.progression >= 0 ? 'text-green-500' : 'text-red-500'
            }`}
          >
            {stats.progression >= 0 ? (
              <GraphUp className="w-4 h-4" />
            ) : (
              <GraphDown className="w-4 h-4" />
            )}
            <span>
              {stats.progression > 0 ? '+' : ''}
              {stats.progression}
            </span>
          </div>
        </div>
      </div>

      {/* Best Rating */}
      <div className="bg-card/50 backdrop-blur-sm border border-primary/10 rounded-xl p-6 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300">
        <div className="flex items-center justify-between mb-2">
          <span className="text-foreground/60 text-sm">Meilleur Rating</span>
          <Star className="w-5 h-5 text-yellow-500" />
        </div>
        <div className="flex items-end gap-2">
          <span className="text-3xl font-bold text-foreground">{stats.bestRating}</span>
          <StarSolid className="w-6 h-6 text-yellow-500 mb-1" />
        </div>
      </div>

      {/* Total Games */}
      <div className="bg-card/50 backdrop-blur-sm border border-primary/10 rounded-xl p-6 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300">
        <div className="flex items-center justify-between mb-2">
          <span className="text-foreground/60 text-sm">Parties Jouees</span>
          <StatsReport className="w-5 h-5 text-primary" />
        </div>
        <div className="text-3xl font-bold text-foreground">{stats.totalGames}</div>
        <div className="text-sm text-foreground/60 mt-1">
          {stats.wins}V - {stats.losses}D - {stats.draws}N
        </div>
      </div>

      {/* Win Rate */}
      <div className="bg-card/50 backdrop-blur-sm border border-primary/10 rounded-xl p-6 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300">
        <div className="flex items-center justify-between mb-2">
          <span className="text-foreground/60 text-sm">Taux de Victoire</span>
          <Percentage className="w-5 h-5 text-primary" />
        </div>
        <div className="text-3xl font-bold text-foreground">{stats.winRate.toFixed(1)}%</div>
        <div className="mt-2 h-2 bg-background/50 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-primary to-primary/70 transition-all duration-1000"
            style={{ width: `${stats.winRate}%` }}
          />
        </div>
      </div>
    </div>
  );
}
