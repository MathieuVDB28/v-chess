import { BarRow, Panel } from '@/app/components/ui';

interface GameModeComparisonProps {
  ratings: { name: string; rating: number }[];
  winRateByMode: { mode: string; winRate: string; total: number }[];
}

export default function GameModeComparison({ ratings, winRateByMode }: GameModeComparisonProps) {
  const highest = Math.max(1, ...ratings.map(({ rating }) => rating));
  return (
    <div className="wide-labels grid gap-[18px] md:grid-cols-2">
      <Panel title="Elo par cadence">
        {ratings.map(({ name, rating }) => (
          <BarRow key={name} label={name} width={(rating / highest) * 100} value={rating} />
        ))}
      </Panel>
      <Panel title="Taux de victoire par cadence">
        {winRateByMode.map(({ mode, winRate, total }) => (
          <div key={mode} title={`${total} parties`}>
            <BarRow label={mode} width={Number(winRate)} value={`${Math.round(Number(winRate))} %`} />
          </div>
        ))}
      </Panel>
    </div>
  );
}
