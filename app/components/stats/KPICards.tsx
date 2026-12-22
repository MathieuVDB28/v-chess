import { Figure } from '@/app/components/ui';
import { signed } from '@/lib/chess/games';
import type { Stats } from '@/types/stats';

export default function KPICards({ stats }: { stats: Stats }) {
  return (
    <section className="figures">
      <Figure label="Elo actuel" value={stats.currentRating}>
        <span className={stats.progression < 0 ? 'text-destructive' : 'text-primary'}>
          {signed(stats.progression)} sur la période
        </span>
      </Figure>
      <Figure label="Meilleur Elo" value={stats.bestRating} />
      <Figure label="Parties jouées" value={stats.totalGames}>
        {stats.wins} V, {stats.draws} N, {stats.losses} D
      </Figure>
      <Figure label="Taux de victoire" value={`${Math.round(stats.winRate)} %`} />
    </section>
  );
}
