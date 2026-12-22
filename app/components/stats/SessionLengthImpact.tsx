'use client';

import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Panel } from '@/app/components/ui';
import { axis, grid, margin, tooltip } from '@/app/components/ui/charts';
import type { SessionImpactData } from '@/types/stats';

const SessionTooltip = tooltip<SessionImpactData>((point) => (
  <>
    <b>
      Partie n° {point.gameNumber} : {point.avgRatingChange > 0 ? '+' : ''}
      {String(point.avgRatingChange).replace('.', ',')} Elo
    </b>
    <br />
    {point.sampleSize} session{point.sampleSize > 1 ? 's' : ''}
  </>
));

export default function SessionLengthImpact({ data }: { data: SessionImpactData[] }) {
  return (
    <Panel title="Effet de la durée des sessions">
      {data.length === 0 ? (
        <p className="text-muted-foreground">Pas assez de parties sur la période.</p>
      ) : (
        <>
          <div className="chart chart-small">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={margin}>
                <CartesianGrid {...grid} />
                <XAxis dataKey="gameNumber" tickFormatter={(value) => `n° ${value}`} minTickGap={10} {...axis} />
                <YAxis {...axis} />
                <Tooltip content={<SessionTooltip />} cursor={{ fill: 'hsl(var(--muted))' }} />
                <ReferenceLine y={0} stroke="hsl(var(--muted-foreground))" />
                <Bar dataKey="avgRatingChange" radius={3} maxBarSize={38} isAnimationActive={false}>
                  {data.map((point) => (
                    <Cell key={point.gameNumber} fill={point.avgRatingChange < 0 ? 'var(--loss)' : 'var(--win)'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="hint">Gain ou perte d&apos;Elo moyen selon le rang de la partie dans la session.</p>
        </>
      )}
    </Panel>
  );
}
