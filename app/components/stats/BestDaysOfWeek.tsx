'use client';

import {
  BarChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ComposedChart,
  ReferenceLine,
} from 'recharts';
import type { DayOfWeekData } from '@/types/stats';

interface BestDaysOfWeekProps {
  data: DayOfWeekData[];
}

export default function BestDaysOfWeek({ data }: BestDaysOfWeekProps) {
  const daysWithGames = data.filter((d) => d.games > 0);
  if (daysWithGames.length === 0) {
    return (
      <div className="bg-card/50 backdrop-blur-sm border border-primary/10 rounded-xl p-6">
        <h2 className="text-2xl font-bold text-foreground mb-4">Performance par Jour</h2>
        <p className="text-foreground/60 text-center py-8">Pas de donnees disponibles.</p>
      </div>
    );
  }

  const bestDay = daysWithGames.reduce((best, d) =>
    d.winRate > best.winRate ? d : best
  );

  return (
    <div className="bg-card/50 backdrop-blur-sm border border-primary/10 rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-foreground">Performance par Jour</h2>
        <span className="px-3 py-1 bg-primary/10 rounded-full text-xs font-medium text-primary">
          Meilleur : {bestDay.dayName}
        </span>
      </div>

      <div className="w-full h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
            <XAxis
              dataKey="dayName"
              stroke="#ffffff60"
              tick={{ fill: '#ffffff60', fontSize: 12 }}
              tickLine={{ stroke: '#ffffff20' }}
            />
            <YAxis
              yAxisId="left"
              stroke="#ffffff60"
              tick={{ fill: '#ffffff60' }}
              tickLine={{ stroke: '#ffffff20' }}
              domain={[0, 100]}
              label={{
                value: 'Winrate %',
                angle: -90,
                position: 'insideLeft',
                fill: '#ffffff40',
              }}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              stroke="#ffffff60"
              tick={{ fill: '#ffffff60' }}
              tickLine={{ stroke: '#ffffff20' }}
              label={{
                value: 'Rating moy.',
                angle: 90,
                position: 'insideRight',
                fill: '#ffffff40',
              }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1a1a1a',
                border: '1px solid #47C47E30',
                borderRadius: '8px',
              }}
              labelStyle={{ color: '#ffffff' }}
            />
            <Bar
              yAxisId="left"
              dataKey="winRate"
              fill="#47C47E"
              name="Winrate %"
              radius={[4, 4, 0, 0]}
              opacity={0.8}
            />
            <ReferenceLine yAxisId="right" y={0} stroke="#ffffff20" />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="avgRatingChange"
              stroke="#f59e0b"
              strokeWidth={2}
              dot={{ fill: '#f59e0b', r: 4 }}
              name="Var. Rating moy."
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
