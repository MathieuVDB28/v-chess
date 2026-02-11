'use client';

import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { StyleAnalysis } from '@/types/ai';

interface StyleRadarChartProps {
  radarData: StyleAnalysis['radarData'];
}

export default function StyleRadarChart({ radarData }: StyleRadarChartProps) {
  const data = [
    { subject: 'Tactique', value: radarData.tactical, fullMark: 100 },
    { subject: 'Positionnel', value: radarData.positional, fullMark: 100 },
    { subject: 'Finales', value: radarData.endgame, fullMark: 100 },
    { subject: 'Ouvertures', value: radarData.opening, fullMark: 100 },
    { subject: 'Temps', value: radarData.timeManagement, fullMark: 100 },
    { subject: 'Constance', value: radarData.consistency, fullMark: 100 },
  ];

  return (
    <ResponsiveContainer width="100%" height={300}>
      <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
        <PolarGrid stroke="#374151" />
        <PolarAngleAxis
          dataKey="subject"
          tick={{ fill: '#9CA3AF', fontSize: 12 }}
        />
        <PolarRadiusAxis
          angle={30}
          domain={[0, 100]}
          tick={{ fill: '#6B7280', fontSize: 10 }}
          tickCount={5}
        />
        <Radar
          name="Niveau"
          dataKey="value"
          stroke="#47C47E"
          fill="#47C47E"
          fillOpacity={0.3}
          strokeWidth={2}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: '#1F2937',
            border: '1px solid #374151',
            borderRadius: '8px',
            color: '#F9FAFB',
          }}
          formatter={(value: number) => [`${value}/100`, 'Score']}
        />
      </RadarChart>
    </ResponsiveContainer>
  );
}
