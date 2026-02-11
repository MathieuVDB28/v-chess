'use client';

import { PieChart, Pie, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface PieDataItem {
  [key: string]: any;
  name: string;
  value: number;
  color: string;
}

interface ResultsDistributionProps {
  pieChartData: PieDataItem[];
}

export default function ResultsDistribution({ pieChartData }: ResultsDistributionProps) {
  return (
    <div className="bg-card/50 backdrop-blur-sm border border-primary/10 rounded-xl p-6">
      <h2 className="text-2xl font-bold text-foreground mb-6">Distribution des Resultats</h2>
      <div className="w-full h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={pieChartData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {pieChartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#1a1a1a',
                border: '1px solid #47C47E30',
                borderRadius: '8px',
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
