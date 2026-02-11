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
import { SkillScores } from '@/types/curriculum';

interface SkillRadarChartProps {
  scores: SkillScores;
}

export default function SkillRadarChart({ scores }: SkillRadarChartProps) {
  const data = [
    { subject: 'Tactiques', value: scores.tactics, fullMark: 100 },
    { subject: 'Finales', value: scores.endgame, fullMark: 100 },
    { subject: 'Stratégie', value: scores.strategy, fullMark: 100 },
    { subject: 'Ouvertures', value: scores.opening, fullMark: 100 },
    { subject: 'Calcul', value: scores.calculation, fullMark: 100 },
    { subject: 'Patterns', value: scores.pattern, fullMark: 100 },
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
          stroke="#06B6D4"
          fill="#06B6D4"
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
