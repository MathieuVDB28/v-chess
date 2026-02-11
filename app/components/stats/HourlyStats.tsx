'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface HourlyData {
  hour: string;
  games: number;
}

interface HourlyStatsProps {
  hourlyStats: HourlyData[];
}

export default function HourlyStats({ hourlyStats }: HourlyStatsProps) {
  return (
    <div className="bg-card/50 backdrop-blur-sm border border-primary/10 rounded-xl p-6 mb-8">
      <h2 className="text-2xl font-bold text-foreground mb-6">Heures de Jeu Preferees</h2>
      <div className="w-full h-[250px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={hourlyStats}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
            <XAxis
              dataKey="hour"
              stroke="#ffffff60"
              tick={{ fill: '#ffffff60' }}
              tickLine={{ stroke: '#ffffff20' }}
            />
            <YAxis
              stroke="#ffffff60"
              tick={{ fill: '#ffffff60' }}
              tickLine={{ stroke: '#ffffff20' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1a1a1a',
                border: '1px solid #47C47E30',
                borderRadius: '8px',
              }}
            />
            <Bar dataKey="games" fill="#47C47E" name="Parties jouees" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
