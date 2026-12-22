'use client';

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Panel } from '@/app/components/ui';
import { axis, grid, margin, timeAxis, tooltip } from '@/app/components/ui/charts';
import { formatDate } from '@/lib/chess/games';
import type { ConsistencyPoint } from '@/types/stats';

const ConsistencyTooltip = tooltip<ConsistencyPoint>((point) => (
  <>
    <b>{point.rollingStdDev.toFixed(1).replace('.', ',')} points d&apos;écart</b>
    <br />
    {formatDate(point.date)}
  </>
));

export default function ConsistencyGraph({ data }: { data: ConsistencyPoint[] }) {
  if (data.length === 0) {
    return (
      <Panel title="Régularité">
        <p className="text-muted-foreground">Il faut au moins 20 parties sur la période.</p>
      </Panel>
    );
  }

  const average = data.reduce((sum, point) => sum + point.rollingStdDev, 0) / data.length;
  const label = average < 15 ? 'Très régulier' : average < 30 ? 'Plutôt régulier' : 'Irrégulier';

  return (
    <Panel title="Régularité" action={<span className="badge">{label}</span>}>
      <div className="chart chart-small">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={margin}>
            <CartesianGrid {...grid} />
            <XAxis dataKey="date" {...timeAxis(data.map((point) => point.date))} />
            <YAxis {...axis} />
            <Tooltip content={<ConsistencyTooltip />} />
            <Area dataKey="rollingStdDev" stroke="var(--win)" strokeWidth={2.2} fill="var(--win)" fillOpacity={0.13} isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <p className="hint">Écart-type de l&apos;Elo sur 20 parties glissantes. Plus la courbe est basse, plus le jeu est régulier.</p>
    </Panel>
  );
}
