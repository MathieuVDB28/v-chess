import { Figure } from '@/app/components/ui';
import { formatDate, signed } from '@/lib/chess/games';
import type { Stats } from '@/types/stats';

export default function AdvancedStats({ stats }: { stats: Stats }) {
  const { bestDay, worstDay } = stats;
  return (
    <section className="figures">
      <Figure label="Plus longue série de victoires" value={stats.longestWinStreak} />
      <Figure label="Plus longue série de défaites" value={stats.longestLossStreak} />
      <Figure label="Meilleure journée" value={signed(bestDay.change)}>{bestDay.date && formatDate(bestDay.date)}</Figure>
      <Figure label="Pire journée" value={signed(worstDay.change)}>{worstDay.date && formatDate(worstDay.date)}</Figure>
    </section>
  );
}
