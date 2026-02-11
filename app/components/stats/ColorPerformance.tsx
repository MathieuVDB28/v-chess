'use client';

import { SunLight, HalfMoon } from 'iconoir-react';
import type { Stats } from '@/types/stats';

interface ColorPerformanceProps {
  stats: Stats;
}

export default function ColorPerformance({ stats }: ColorPerformanceProps) {
  return (
    <div className="bg-card/50 backdrop-blur-sm border border-primary/10 rounded-xl p-6 mb-8">
      <h2 className="text-2xl font-bold text-foreground mb-6">Performance par Couleur</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* White */}
        <div className="bg-background/30 rounded-lg p-6 border border-white/10">
          <div className="flex items-center gap-3 mb-4">
            <SunLight className="w-8 h-8 text-gray-200" />
            <div>
              <h3 className="text-xl font-bold text-foreground">Blancs</h3>
              <p className="text-sm text-foreground/60">{stats.whiteGames} parties</p>
            </div>
          </div>
          <div className="text-4xl font-bold text-foreground mb-2">
            {stats.whiteWinRate.toFixed(1)}%
          </div>
          <div className="h-3 bg-background/50 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-gray-300 to-gray-100 transition-all duration-1000"
              style={{ width: `${stats.whiteWinRate}%` }}
            />
          </div>
        </div>

        {/* Black */}
        <div className="bg-background/30 rounded-lg p-6 border border-gray-700/30">
          <div className="flex items-center gap-3 mb-4">
            <HalfMoon className="w-8 h-8 text-gray-400" />
            <div>
              <h3 className="text-xl font-bold text-foreground">Noirs</h3>
              <p className="text-sm text-foreground/60">{stats.blackGames} parties</p>
            </div>
          </div>
          <div className="text-4xl font-bold text-foreground mb-2">
            {stats.blackWinRate.toFixed(1)}%
          </div>
          <div className="h-3 bg-background/50 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-gray-600 to-gray-800 transition-all duration-1000"
              style={{ width: `${stats.blackWinRate}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
