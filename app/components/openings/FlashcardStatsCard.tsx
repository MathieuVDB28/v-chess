'use client';

import { FlashcardStats } from '@/types/openings';

interface FlashcardStatsCardProps {
  stats: FlashcardStats;
}

export default function FlashcardStatsCard({ stats }: FlashcardStatsCardProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      <StatItem label="Total" value={stats.totalCards} color="text-foreground" />
      <StatItem label="À réviser" value={stats.dueToday} color="text-orange-400" highlight={stats.dueToday > 0} />
      <StatItem label="Nouvelles" value={stats.newCards} color="text-blue-400" />
      <StatItem label="En cours" value={stats.learning} color="text-yellow-400" />
      <StatItem label="Maîtrisées" value={stats.mastered} color="text-green-400" />
      <StatItem label="Précision" value={`${stats.averageAccuracy.toFixed(0)}%`} color="text-emerald-400" />
    </div>
  );
}

function StatItem({ label, value, color, highlight }: {
  label: string;
  value: number | string;
  color: string;
  highlight?: boolean;
}) {
  return (
    <div className={`bg-card/50 backdrop-blur-sm border rounded-xl p-3 text-center ${
      highlight ? 'border-orange-500/30' : 'border-foreground/10'
    }`}>
      <div className={`text-2xl font-bold ${color}`}>{value}</div>
      <div className="text-xs text-foreground/50 mt-1">{label}</div>
    </div>
  );
}
