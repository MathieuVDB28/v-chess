'use client';

import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Panel } from '@/app/components/ui';
import { axis, grid, margin, tooltip } from '@/app/components/ui/charts';

export interface WinrateBar {
  label: string;
  name: string;
  winRate: number;
  games: number;
}

const WinrateTooltip = tooltip<WinrateBar>(({ name, winRate, games }) => (
  <>
    <b>{name} : {Math.round(winRate)} %</b>
    <br />
    {games} partie{games > 1 ? 's' : ''}
  </>
));

/** Taux de victoire par créneau. Le meilleur est mis en avant s'il repose sur au moins 3 parties. */
export default function WinrateBars({ title, bestLabel, data }: { title: string; bestLabel: string; data: WinrateBar[] }) {
  const best = data
    .filter((bar) => bar.games >= 3)
    .reduce<WinrateBar | null>((top, bar) => (!top || bar.winRate > top.winRate ? bar : top), null);

  return (
    <Panel title={title} action={best ? <span className="badge">{bestLabel} {best.name}</span> : undefined}>
      <div className="chart chart-small">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={margin}>
            <CartesianGrid {...grid} />
            <XAxis dataKey="label" interval={data.length > 12 ? 3 : 0} {...axis} />
            <YAxis domain={[0, 100]} ticks={[0, 50, 100]} unit="%" {...axis} />
            <Tooltip content={<WinrateTooltip />} cursor={{ fill: 'hsl(var(--muted))' }} />
            <Bar dataKey="winRate" radius={[4, 4, 0, 0]} maxBarSize={38} isAnimationActive={false}>
              {data.map((bar) => (
                <Cell key={bar.label} fill={bar === best ? 'var(--gold)' : 'var(--win)'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Panel>
  );
}
