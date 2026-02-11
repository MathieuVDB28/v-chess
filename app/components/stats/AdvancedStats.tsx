'use client';

import { GraphUp, GraphDown, Trophy, Clock } from 'iconoir-react';
import dayjs from 'dayjs';
import type { Stats } from '@/types/stats';

interface AdvancedStatsProps {
  stats: Stats;
}

export default function AdvancedStats({ stats }: AdvancedStatsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Longest Win Streak */}
      <div className="bg-card/50 backdrop-blur-sm border border-green-500/20 rounded-xl p-6 hover:border-green-500/40 transition-all">
        <div className="flex items-center gap-2 mb-2">
          <GraphUp className="w-5 h-5 text-green-500" />
          <span className="text-foreground/60 text-sm">Plus longue serie de victoires</span>
        </div>
        <div className="text-3xl font-bold text-green-500">{stats.longestWinStreak}</div>
      </div>

      {/* Longest Loss Streak */}
      <div className="bg-card/50 backdrop-blur-sm border border-red-500/20 rounded-xl p-6 hover:border-red-500/40 transition-all">
        <div className="flex items-center gap-2 mb-2">
          <GraphDown className="w-5 h-5 text-red-500" />
          <span className="text-foreground/60 text-sm">Plus longue serie de defaites</span>
        </div>
        <div className="text-3xl font-bold text-red-500">{stats.longestLossStreak}</div>
      </div>

      {/* Best Day */}
      <div className="bg-card/50 backdrop-blur-sm border border-primary/10 rounded-xl p-6 hover:border-primary/30 transition-all">
        <div className="flex items-center gap-2 mb-2">
          <Trophy className="w-5 h-5 text-primary" />
          <span className="text-foreground/60 text-sm">Meilleure journee</span>
        </div>
        <div className="text-2xl font-bold text-primary">
          {stats.bestDay.change > 0 ? '+' : ''}
          {stats.bestDay.change}
        </div>
        <div className="text-xs text-foreground/40 mt-1">
          {stats.bestDay.date && dayjs(stats.bestDay.date).format('DD/MM/YYYY')}
        </div>
      </div>

      {/* Worst Day */}
      <div className="bg-card/50 backdrop-blur-sm border border-primary/10 rounded-xl p-6 hover:border-primary/30 transition-all">
        <div className="flex items-center gap-2 mb-2">
          <Clock className="w-5 h-5 text-orange-500" />
          <span className="text-foreground/60 text-sm">Pire journee</span>
        </div>
        <div className="text-2xl font-bold text-orange-500">
          {stats.worstDay.change > 0 ? '+' : ''}
          {stats.worstDay.change}
        </div>
        <div className="text-xs text-foreground/40 mt-1">
          {stats.worstDay.date && dayjs(stats.worstDay.date).format('DD/MM/YYYY')}
        </div>
      </div>
    </div>
  );
}
