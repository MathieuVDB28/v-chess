import { BarRow, Panel } from '@/app/components/ui';
import { percent } from '@/lib/chess/games';
import type { Stats } from '@/types/stats';

export default function ResultsDistribution({ stats }: { stats: Stats }) {
  const rows = [
    { label: 'Victoires', count: stats.wins, color: 'var(--win)' },
    { label: 'Nulles', count: stats.draws, color: 'var(--draw)' },
    { label: 'Défaites', count: stats.losses, color: 'var(--loss)' },
  ];
  return (
    <Panel title="Résultats">
      {rows.map(({ label, count, color }) => (
        <BarRow
          key={label}
          label={label}
          color={color}
          width={(count / (stats.totalGames || 1)) * 100}
          value={`${count} (${percent(count, stats.totalGames)} %)`}
        />
      ))}
    </Panel>
  );
}
