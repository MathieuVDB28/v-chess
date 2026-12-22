'use client';

import { useMemo } from 'react';
import { Area, CartesianGrid, ComposedChart, Line, ReferenceDot, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Star } from 'iconoir-react';
import { Panel } from '@/app/components/ui';
import { grid, margin, ratingAxis, timeAxis, tooltip } from '@/app/components/ui/charts';
import { dailyLast, formatDate } from '@/lib/chess/games';
import type { Milestone } from '@/types/stats';

export interface RatingChartPoint {
  date: number;
  rating?: number;
  prediction?: number;
}

interface RatingEvolutionChartProps {
  history: RatingChartPoint[];
  prediction: RatingChartPoint[];
  milestones: Milestone[];
  onShowMilestones: () => void;
}

const RatingTooltip = tooltip<RatingChartPoint>((point) => (
  <>
    <b>{point.rating ?? point.prediction} Elo{point.rating === undefined ? ' (projection)' : ''}</b>
    <br />
    {formatDate(point.date)}
  </>
));

export default function RatingEvolutionChart({ history, prediction, milestones, onShowMilestones }: RatingEvolutionChartProps) {
  const points = useMemo(() => {
    const days = dailyLast(history).map((point) => ({ ...point }) as RatingChartPoint);
    const last = days.at(-1);
    // La projection part du dernier point connu
    if (last && prediction.length) last.prediction = last.rating;
    return [...days, ...prediction];
  }, [history, prediction]);

  const start = points[0]?.date ?? 0;

  return (
    <Panel
      title="Évolution de l'Elo"
      action={
        milestones.length > 0 ? (
          <button type="button" className="btn" onClick={onShowMilestones}>
            <Star className="h-5 w-5" />
            {milestones.length} palier{milestones.length > 1 ? 's' : ''} atteint{milestones.length > 1 ? 's' : ''}
          </button>
        ) : undefined
      }
    >
      <div className="chart">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={points} margin={margin}>
            <CartesianGrid {...grid} />
            <XAxis dataKey="date" {...timeAxis(points.map((point) => point.date))} />
            <YAxis {...ratingAxis(points.map((point) => point.rating ?? point.prediction ?? 0))} />
            <Tooltip content={<RatingTooltip />} />
            <Area dataKey="rating" stroke="var(--win)" strokeWidth={2.2} fill="var(--win)" fillOpacity={0.13} isAnimationActive={false} />
            <Line dataKey="prediction" stroke="hsl(var(--foreground))" strokeWidth={2} strokeDasharray="6 5" dot={false} isAnimationActive={false} />
            {milestones
              .filter((milestone) => milestone.date >= start)
              .map((milestone) => (
                <ReferenceDot key={milestone.rating} x={milestone.date} y={milestone.rating} r={6} fill="var(--gold)" stroke="hsl(var(--card))" strokeWidth={2} />
              ))}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <div className="legend">
        <span><i style={{ background: 'var(--win)' }} />Elo</span>
        {prediction.length > 0 && (
          <span><i style={{ background: 'hsl(var(--foreground))', height: 3, verticalAlign: 4 }} />Projection à 7 jours</span>
        )}
        <span><i style={{ background: 'var(--gold)' }} />Palier franchi</span>
      </div>
    </Panel>
  );
}
