'use client';

import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

interface RadarDataItem {
  name: string;
  rating: number;
}

interface WinRateByModeItem {
  mode: string;
  winRate: string;
  total: number;
}

interface GameModeComparisonProps {
  radarData: RadarDataItem[];
  winRateByMode: WinRateByModeItem[];
}

export default function GameModeComparison({ radarData, winRateByMode }: GameModeComparisonProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
      {/* Radar Chart - Game Modes Comparison */}
      {radarData.length > 0 && (
        <div className="bg-card/50 backdrop-blur-sm border border-primary/10 rounded-xl p-6">
          <h2 className="text-2xl font-bold text-foreground mb-6">
            Comparaison des Modes de Jeu
          </h2>
          <div className="w-full h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#ffffff20" />
                <PolarAngleAxis
                  dataKey="name"
                  stroke="#ffffff60"
                  tick={{ fill: '#ffffff60' }}
                />
                <PolarRadiusAxis stroke="#ffffff60" tick={{ fill: '#ffffff60' }} />
                <Radar
                  name="Rating"
                  dataKey="rating"
                  stroke="#47C47E"
                  fill="#47C47E"
                  fillOpacity={0.3}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1a1a1a',
                    border: '1px solid #47C47E30',
                    borderRadius: '8px',
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Win Rate by Mode */}
      <div className="bg-card/50 backdrop-blur-sm border border-primary/10 rounded-xl p-6">
        <h2 className="text-2xl font-bold text-foreground mb-6">
          Taux de Victoire par Mode
        </h2>
        <div className="space-y-4">
          {winRateByMode.map((mode) => (
            <div key={mode.mode}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-foreground font-medium">{mode.mode}</span>
                <span className="text-primary font-bold">{mode.winRate}%</span>
              </div>
              <div className="h-2 bg-background/50 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-primary to-primary/70 transition-all duration-1000"
                  style={{ width: `${mode.winRate}%` }}
                />
              </div>
              <div className="text-xs text-foreground/40 mt-1">{mode.total} parties</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
