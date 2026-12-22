'use client';

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Panel } from '@/app/components/ui';
import { axis, grid, margin, tooltip } from '@/app/components/ui/charts';

interface HourlyData {
  hour: string;
  games: number;
}

const HourTooltip = tooltip<HourlyData>(({ hour, games }) => (
  <>
    <b>{hour}</b>
    <br />
    {games} partie{games > 1 ? 's' : ''}
  </>
));

export default function HourlyStats({ hourlyStats }: { hourlyStats: HourlyData[] }) {
  return (
    <Panel title="Heures de jeu">
      <div className="chart chart-small">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={hourlyStats} margin={margin}>
            <CartesianGrid {...grid} />
            <XAxis dataKey="hour" interval={2} {...axis} />
            <YAxis allowDecimals={false} {...axis} />
            <Tooltip content={<HourTooltip />} cursor={{ fill: 'hsl(var(--muted))' }} />
            <Bar dataKey="games" fill="var(--win)" radius={[4, 4, 0, 0]} maxBarSize={38} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Panel>
  );
}
