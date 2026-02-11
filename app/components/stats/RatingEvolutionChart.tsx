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
  ReferenceDot,
} from 'recharts';
import { StarSolid } from 'iconoir-react';
import type { Milestone } from '@/types/stats';

interface ChartDataPoint {
  date: string;
  timestamp: number;
  rating: number;
  fullDate: string;
  prediction?: number;
}

interface RatingEvolutionChartProps {
  lineChartData: ChartDataPoint[];
  milestones: Milestone[];
  onShowMilestones: () => void;
}

export default function RatingEvolutionChart({
  lineChartData,
  milestones,
  onShowMilestones,
}: RatingEvolutionChartProps) {
  return (
    <div className="bg-card/50 backdrop-blur-sm border border-primary/10 rounded-xl p-6 mb-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-foreground">Evolution du Rating</h2>
        {milestones.length > 0 && (
          <button
            onClick={onShowMilestones}
            className="flex items-center gap-2 text-sm text-foreground/60 hover:text-primary transition-colors bg-primary/10 hover:bg-primary/20 px-4 py-2 rounded-lg cursor-pointer"
          >
            <StarSolid className="w-4 h-4 text-yellow-500" />
            <span>{milestones.length} jalons atteints</span>
          </button>
        )}
      </div>
      <div className="w-full h-[400px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={lineChartData}>
            <defs>
              <linearGradient id="colorRating" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#47C47E" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#47C47E" stopOpacity={0} />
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
              stroke="#ffffff60"
              tick={{ fill: '#ffffff60' }}
              tickLine={{ stroke: '#ffffff20' }}
              domain={['dataMin - 50', 'dataMax + 50']}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1a1a1a',
                border: '1px solid #47C47E30',
                borderRadius: '8px',
              }}
              labelStyle={{ color: '#ffffff' }}
              itemStyle={{ color: '#47C47E' }}
            />
            <Area
              type="monotone"
              dataKey="rating"
              stroke="#47C47E"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorRating)"
              connectNulls={false}
            />
            <Line
              type="monotone"
              dataKey="prediction"
              stroke="#f59e0b"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={false}
              connectNulls
            />
            {milestones.map((milestone) => {
              const dataPoint = lineChartData.find(
                (d) => d.timestamp && Math.abs(d.timestamp - milestone.date) < 86400000
              );
              if (dataPoint) {
                return (
                  <ReferenceDot
                    key={milestone.rating}
                    x={dataPoint.date}
                    y={milestone.rating}
                    r={6}
                    fill="#fbbf24"
                    stroke="#fff"
                    strokeWidth={2}
                  />
                );
              }
              return null;
            })}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
