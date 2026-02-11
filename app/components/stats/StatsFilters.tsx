'use client';

import { Calendar, Download } from 'iconoir-react';
import type { TimeFilter, GameMode } from '@/types/stats';

const TIME_FILTERS: { value: TimeFilter; label: string }[] = [
  { value: '7d', label: '7 jours' },
  { value: '1m', label: '1 mois' },
  { value: '3m', label: '3 mois' },
  { value: '6m', label: '6 mois' },
  { value: '1y', label: '1 an' },
  { value: 'all', label: 'Tout' },
];

const GAME_MODES: { value: GameMode; label: string; color: string }[] = [
  { value: 'bullet', label: 'Bullet', color: '#ef4444' },
  { value: 'blitz', label: 'Blitz', color: '#f59e0b' },
  { value: 'rapid', label: 'Rapid', color: '#3b82f6' },
  { value: 'daily', label: 'Daily', color: '#8b5cf6' },
];

interface StatsFiltersProps {
  timeFilter: TimeFilter;
  setTimeFilter: (filter: TimeFilter) => void;
  gameModeFilter: GameMode;
  setGameModeFilter: (mode: GameMode) => void;
  onExport: () => void;
}

export { TIME_FILTERS, GAME_MODES };

export default function StatsFilters({
  timeFilter,
  setTimeFilter,
  gameModeFilter,
  setGameModeFilter,
  onExport,
}: StatsFiltersProps) {
  return (
    <div className="bg-card/50 backdrop-blur-sm border border-primary/10 rounded-xl p-6 mb-8">
      <div className="flex items-center gap-2 mb-4">
        <Calendar className="w-5 h-5 text-primary" />
        <h2 className="text-xl font-bold text-foreground">Filtres</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Time Filter */}
        <div>
          <label className="text-sm text-foreground/60 mb-2 block">Periode</label>
          <div className="flex flex-wrap gap-2">
            {TIME_FILTERS.map((filter) => (
              <button
                key={filter.value}
                onClick={() => setTimeFilter(filter.value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  timeFilter === filter.value
                    ? 'bg-primary text-background'
                    : 'bg-background/50 text-foreground/60 hover:bg-background hover:text-foreground'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {/* Game Mode Filter */}
        <div>
          <label className="text-sm text-foreground/60 mb-2 block">Mode de jeu</label>
          <div className="flex flex-wrap gap-2">
            {GAME_MODES.map((mode) => (
              <button
                key={mode.value}
                onClick={() => setGameModeFilter(mode.value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  gameModeFilter === mode.value
                    ? 'bg-primary text-background'
                    : 'bg-background/50 text-foreground/60 hover:bg-background hover:text-foreground'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Export Button */}
      <div className="mt-4 flex justify-end">
        <button
          onClick={onExport}
          className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary hover:bg-primary/20 rounded-lg transition-colors"
        >
          <Download className="w-4 h-4" />
          <span className="text-sm font-medium">Exporter les donnees</span>
        </button>
      </div>
    </div>
  );
}
