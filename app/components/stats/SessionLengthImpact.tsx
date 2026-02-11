'use client';

import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import type { SessionImpactData } from '@/types/stats';

interface SessionLengthImpactProps {
  data: SessionImpactData[];
}

export default function SessionLengthImpact({ data }: SessionLengthImpactProps) {
  if (data.length === 0) {
    return (
      <div className="bg-card/50 backdrop-blur-sm border border-primary/10 rounded-xl p-6">
        <h2 className="text-2xl font-bold text-foreground mb-4">Impact de la Longueur de Session</h2>
        <p className="text-foreground/60 text-center py-8">Pas assez de donnees.</p>
      </div>
    );
  }

  // Find optimal session length: last game number with positive avg rating change
  const positiveGames = data.filter((d) => d.avgRatingChange >= 0 && d.gameNumber > 1);
  const optimalLength = positiveGames.length > 0
    ? positiveGames[positiveGames.length - 1].gameNumber
    : data[0]?.gameNumber || 1;

  return (
    <div className="bg-card/50 backdrop-blur-sm border border-primary/10 rounded-xl p-6">
      <h2 className="text-2xl font-bold text-foreground mb-4">Impact de la Longueur de Session</h2>
      <p className="text-sm text-foreground/60 mb-4">
        Comment votre performance evolue au fil des parties consecutives dans une session.
      </p>

      <div className="w-full h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
            <XAxis
              dataKey="gameNumber"
              stroke="#ffffff60"
              tick={{ fill: '#ffffff60' }}
              tickLine={{ stroke: '#ffffff20' }}
              label={{
                value: 'Partie # dans la session',
                position: 'insideBottom',
                offset: -5,
                fill: '#ffffff40',
              }}
            />
            <YAxis
              yAxisId="left"
              stroke="#ffffff60"
              tick={{ fill: '#ffffff60' }}
              tickLine={{ stroke: '#ffffff20' }}
              label={{
                value: 'Nb sessions',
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
                value: 'Var. Rating',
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
              formatter={(value: number, name: string) => {
                if (name === 'Var. Rating moy.') return [`${value > 0 ? '+' : ''}${value}`, name];
                return [value, name];
              }}
              labelFormatter={(label) => `Partie #${label}`}
            />
            <ReferenceLine yAxisId="right" y={0} stroke="#ffffff30" strokeDasharray="3 3" />
            <Bar
              yAxisId="left"
              dataKey="sampleSize"
              fill="#ffffff15"
              name="Nb sessions"
              radius={[4, 4, 0, 0]}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="avgRatingChange"
              stroke="#47C47E"
              strokeWidth={2}
              dot={(props: any) => {
                const { cx, cy, payload } = props;
                const color = payload.avgRatingChange >= 0 ? '#47C47E' : '#ef4444';
                return (
                  <circle cx={cx} cy={cy} r={4} fill={color} stroke={color} strokeWidth={1} />
                );
              }}
              name="Var. Rating moy."
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Optimal callout */}
      <div className="mt-4 bg-primary/10 border border-primary/20 rounded-lg p-4 text-center">
        <p className="text-sm text-primary">
          Votre longueur de session optimale est de <span className="font-bold">{optimalLength} parties</span>.
          Au-dela, votre performance tend a se degrader.
        </p>
      </div>
    </div>
  );
}
