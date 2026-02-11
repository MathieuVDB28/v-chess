'use client';

import {
  AreaChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import dayjs from 'dayjs';
import type { ConsistencyPoint } from '@/types/stats';

interface ConsistencyGraphProps {
  data: ConsistencyPoint[];
}

export default function ConsistencyGraph({ data }: ConsistencyGraphProps) {
  if (data.length === 0) {
    return (
      <div className="bg-card/50 backdrop-blur-sm border border-primary/10 rounded-xl p-6">
        <h2 className="text-2xl font-bold text-foreground mb-4">Consistance du Jeu</h2>
        <p className="text-foreground/60 text-center py-8">
          Pas assez de parties pour analyser la consistance (minimum 20 parties requises).
        </p>
      </div>
    );
  }

  const chartData = data.map((point) => ({
    date: dayjs(point.date).format('DD/MM'),
    stdDev: point.rollingStdDev,
    rating: point.rating,
  }));

  const avgStdDev = data.reduce((sum, d) => sum + d.rollingStdDev, 0) / data.length;
  const consistencyLabel =
    avgStdDev < 15 ? 'Tres consistant' : avgStdDev < 30 ? 'Moderement consistant' : 'Erratique';

  return (
    <div className="bg-card/50 backdrop-blur-sm border border-primary/10 rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-foreground">Consistance du Jeu</h2>
        <span
          className={`px-3 py-1 rounded-full text-xs font-medium ${
            avgStdDev < 15
              ? 'bg-green-500/20 text-green-400'
              : avgStdDev < 30
              ? 'bg-yellow-500/20 text-yellow-400'
              : 'bg-red-500/20 text-red-400'
          }`}
        >
          {consistencyLabel}
        </span>
      </div>
      <p className="text-sm text-foreground/60 mb-4">
        Ecart-type glissant sur 20 parties. Plus la zone est basse, plus votre jeu est regulier.
      </p>
      <div className="w-full h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorStdDev" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#47C47E" stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
            <XAxis
              dataKey="date"
              stroke="#ffffff60"
              tick={{ fill: '#ffffff60' }}
              tickLine={{ stroke: '#ffffff20' }}
            />
            <YAxis
              yAxisId="left"
              stroke="#ffffff60"
              tick={{ fill: '#ffffff60' }}
              tickLine={{ stroke: '#ffffff20' }}
              label={{
                value: 'Volatilite',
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
              domain={['dataMin - 50', 'dataMax + 50']}
              label={{
                value: 'Rating',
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
            <Area
              yAxisId="left"
              type="monotone"
              dataKey="stdDev"
              stroke="#ef4444"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorStdDev)"
              name="Volatilite"
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="rating"
              stroke="#47C47E"
              strokeWidth={1}
              strokeDasharray="3 3"
              dot={false}
              name="Rating"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
