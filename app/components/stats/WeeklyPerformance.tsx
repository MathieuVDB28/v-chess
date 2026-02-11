'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const CHART_COLORS = {
  win: '#47C47E',
  loss: '#ef4444',
  draw: '#f59e0b',
};

interface WeeklyData {
  week: string;
  wins: number;
  losses: number;
  draws: number;
  winRate: string;
}

interface WeeklyPerformanceProps {
  performanceByWeek: WeeklyData[];
}

export default function WeeklyPerformance({ performanceByWeek }: WeeklyPerformanceProps) {
  return (
    <div className="bg-card/50 backdrop-blur-sm border border-primary/10 rounded-xl p-6">
      <h2 className="text-2xl font-bold text-foreground mb-6">Performance Hebdomadaire</h2>
      <div className="w-full h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={performanceByWeek}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
            <XAxis
              dataKey="week"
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
            <Legend />
            <Bar dataKey="wins" fill={CHART_COLORS.win} name="Victoires" />
            <Bar dataKey="losses" fill={CHART_COLORS.loss} name="Defaites" />
            <Bar dataKey="draws" fill={CHART_COLORS.draw} name="Nulles" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
