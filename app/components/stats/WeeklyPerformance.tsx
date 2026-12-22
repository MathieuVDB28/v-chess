'use client';

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { OutcomeLegend, Panel } from '@/app/components/ui';
import { axis, grid, margin, tooltip } from '@/app/components/ui/charts';

export interface WeeklyData {
  week: string;
  wins: number;
  losses: number;
  draws: number;
}

const WeekTooltip = tooltip<WeeklyData>((week) => (
  <>
    <b>Semaine du {week.week}</b>
    <br />
    {week.wins} V, {week.draws} N, {week.losses} D
  </>
));

const segment = { stackId: 'week', maxBarSize: 38, stroke: 'hsl(var(--card))', strokeWidth: 1, isAnimationActive: false } as const;

export default function WeeklyPerformance({ performanceByWeek }: { performanceByWeek: WeeklyData[] }) {
  return (
    <Panel title="Semaine par semaine">
      <div className="chart">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={performanceByWeek} margin={margin}>
            <CartesianGrid {...grid} />
            <XAxis dataKey="week" minTickGap={12} {...axis} />
            <YAxis allowDecimals={false} {...axis} />
            <Tooltip content={<WeekTooltip />} cursor={{ fill: 'hsl(var(--muted))' }} />
            <Bar dataKey="wins" fill="var(--win)" {...segment} />
            <Bar dataKey="draws" fill="var(--draw)" {...segment} />
            <Bar dataKey="losses" fill="var(--loss)" {...segment} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <OutcomeLegend />
    </Panel>
  );
}
