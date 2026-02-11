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
import type { HourlyWinrateData } from '@/types/stats';

interface WinrateByHourProps {
  data: HourlyWinrateData[];
}

export default function WinrateByHour({ data }: WinrateByHourProps) {
  const hoursWithGames = data.filter((d) => d.games > 0);
  if (hoursWithGames.length === 0) {
    return (
      <div className="bg-card/50 backdrop-blur-sm border border-primary/10 rounded-xl p-6">
        <h2 className="text-2xl font-bold text-foreground mb-4">Winrate par Heure</h2>
        <p className="text-foreground/60 text-center py-8">Pas de donnees disponibles.</p>
      </div>
    );
  }

  const bestHour = hoursWithGames.reduce((best, h) =>
    h.winRate > best.winRate ? h : best
  );
  const worstHour = hoursWithGames.reduce((worst, h) =>
    h.winRate < worst.winRate ? h : worst
  );

  return (
    <div className="bg-card/50 backdrop-blur-sm border border-primary/10 rounded-xl p-6">
      <h2 className="text-2xl font-bold text-foreground mb-4">Winrate par Heure</h2>

      <div className="w-full h-[350px]">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data}>
            <PolarGrid stroke="#ffffff20" />
            <PolarAngleAxis
              dataKey="label"
              stroke="#ffffff60"
              tick={{ fill: '#ffffff60', fontSize: 11 }}
            />
            <PolarRadiusAxis
              stroke="#ffffff60"
              tick={{ fill: '#ffffff40', fontSize: 10 }}
              domain={[0, 100]}
            />
            <Radar
              name="Winrate"
              dataKey="winRate"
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
              formatter={(value: number, _name: string, props: any) => {
                const item = props.payload;
                return [
                  `${value}% (${item.wins}V/${item.losses}D/${item.draws}N sur ${item.games} parties)`,
                  'Winrate',
                ];
              }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Best & Worst */}
      <div className="grid grid-cols-2 gap-4 mt-4">
        <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-3 text-center">
          <div className="text-lg font-bold text-green-400">{bestHour.label}</div>
          <div className="text-sm text-green-400/80">{bestHour.winRate}% winrate</div>
          <div className="text-xs text-foreground/40">{bestHour.games} parties</div>
        </div>
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 text-center">
          <div className="text-lg font-bold text-red-400">{worstHour.label}</div>
          <div className="text-sm text-red-400/80">{worstHour.winRate}% winrate</div>
          <div className="text-xs text-foreground/40">{worstHour.games} parties</div>
        </div>
      </div>
    </div>
  );
}
