import { Download } from 'iconoir-react';
import { Segmented } from '@/app/components/ui';
import { timeClassLabel, type Platform } from '@/lib/chess/games';
import type { TimeFilter, GameMode } from '@/types/stats';

const TIME_FILTERS: { value: TimeFilter; label: string }[] = [
  { value: '7d', label: '7 jours' },
  { value: '1m', label: '1 mois' },
  { value: '3m', label: '3 mois' },
  { value: '6m', label: '6 mois' },
  { value: '1y', label: '1 an' },
  { value: 'all', label: 'Tout' },
];

interface StatsFiltersProps {
  platform: Platform;
  modes: GameMode[];
  timeFilter: TimeFilter;
  setTimeFilter: (filter: TimeFilter) => void;
  gameModeFilter: GameMode;
  setGameModeFilter: (mode: GameMode) => void;
  onExport: () => void;
}

export default function StatsFilters({
  platform,
  modes,
  timeFilter,
  setTimeFilter,
  gameModeFilter,
  setGameModeFilter,
  onExport,
}: StatsFiltersProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5">
      <Segmented label="Période" options={TIME_FILTERS} value={timeFilter} onChange={setTimeFilter} />
      <Segmented label="Cadence" options={modes.map((value) => ({ value, label: timeClassLabel(value, platform) }))} value={gameModeFilter} onChange={setGameModeFilter} />
      <button type="button" className="btn" onClick={onExport}>
        <Download className="h-5 w-5" />
        Exporter en CSV
      </button>
    </div>
  );
}
