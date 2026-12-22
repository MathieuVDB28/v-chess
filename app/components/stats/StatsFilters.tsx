import { Download } from 'iconoir-react';
import { Segmented } from '@/app/components/ui';
import type { TimeFilter, GameMode } from '@/types/stats';

const TIME_FILTERS: { value: TimeFilter; label: string }[] = [
  { value: '7d', label: '7 jours' },
  { value: '1m', label: '1 mois' },
  { value: '3m', label: '3 mois' },
  { value: '6m', label: '6 mois' },
  { value: '1y', label: '1 an' },
  { value: 'all', label: 'Tout' },
];

const GAME_MODES: { value: GameMode; label: string }[] = [
  { value: 'bullet', label: 'Bullet' },
  { value: 'blitz', label: 'Blitz' },
  { value: 'rapid', label: 'Rapid' },
  { value: 'daily', label: 'Daily' },
];

interface StatsFiltersProps {
  timeFilter: TimeFilter;
  setTimeFilter: (filter: TimeFilter) => void;
  gameModeFilter: GameMode;
  setGameModeFilter: (mode: GameMode) => void;
  onExport: () => void;
}

export default function StatsFilters({
  timeFilter,
  setTimeFilter,
  gameModeFilter,
  setGameModeFilter,
  onExport,
}: StatsFiltersProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5">
      <Segmented label="Période" options={TIME_FILTERS} value={timeFilter} onChange={setTimeFilter} />
      <Segmented label="Cadence" options={GAME_MODES} value={gameModeFilter} onChange={setGameModeFilter} />
      <button type="button" className="btn" onClick={onExport}>
        <Download className="h-5 w-5" />
        Exporter en CSV
      </button>
    </div>
  );
}
