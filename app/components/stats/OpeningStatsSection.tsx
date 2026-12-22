import { OutcomeBar, Panel } from '@/app/components/ui';
import type { OpeningStats } from '@/types/stats';

export default function OpeningStatsSection({ openingStats }: { openingStats: OpeningStats[] }) {
  if (openingStats.length === 0) return null;

  return (
    <Panel title="Ouvertures les plus jouées">
      <ul className="grid gap-x-8 gap-y-4 md:grid-cols-2">
        {openingStats.map(({ name, count, wins, draws, losses, winRate }) => (
          <li key={name} className="min-w-0">
            <div className="flex justify-between gap-3">
              <b className="min-w-0 break-words">{name}</b>
              <span className="whitespace-nowrap text-sm">{Math.round(winRate)} %</span>
            </div>
            <p className="hint mb-1.5 mt-0.5">{count} partie{count > 1 ? 's' : ''}</p>
            <OutcomeBar tally={{ wins, draws, losses, total: count }} />
          </li>
        ))}
      </ul>
    </Panel>
  );
}
