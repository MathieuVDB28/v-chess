import { BarRow, Panel } from '@/app/components/ui';
import type { Stats } from '@/types/stats';

export default function ColorPerformance({ stats }: { stats: Stats }) {
  const rows = [
    { label: 'Blancs', piece: 'piece', rate: stats.whiteWinRate, games: stats.whiteGames },
    { label: 'Noirs', piece: 'piece piece-black', rate: stats.blackWinRate, games: stats.blackGames },
  ];
  return (
    <Panel title="Taux de victoire par couleur">
      {rows.map(({ label, piece, rate, games }) => (
        <div key={label}>
          <BarRow label={<><i className={piece} />{label}</>} width={rate} value={`${Math.round(rate)} %`} />
          <p className="hint mt-1">{games} partie{games > 1 ? 's' : ''}</p>
        </div>
      ))}
    </Panel>
  );
}
