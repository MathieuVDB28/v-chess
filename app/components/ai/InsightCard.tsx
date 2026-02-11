'use client';

import { Insight } from '@/types/ai';
import {
  Clock,
  Book,
  Archery,
  Crown,
  Brain,
  LightBulb,
  WarningTriangle,
  CheckCircle,
  InfoCircle,
} from 'iconoir-react';

interface InsightCardProps {
  insight: Insight;
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Clock,
  Book,
  Target: Archery,
  Archery,
  Crown,
  Brain,
  Lightbulb: LightBulb,
  LightBulb,
};

const categoryColors: Record<string, { bg: string; border: string; text: string }> = {
  time: { bg: 'bg-blue-500/10', border: 'border-blue-500/30', text: 'text-blue-400' },
  opening: { bg: 'bg-yellow-500/10', border: 'border-yellow-500/30', text: 'text-yellow-400' },
  tactics: { bg: 'bg-red-500/10', border: 'border-red-500/30', text: 'text-red-400' },
  endgame: { bg: 'bg-purple-500/10', border: 'border-purple-500/30', text: 'text-purple-400' },
  psychology: { bg: 'bg-pink-500/10', border: 'border-pink-500/30', text: 'text-pink-400' },
  general: { bg: 'bg-primary/10', border: 'border-primary/30', text: 'text-primary' },
};

const priorityIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  high: WarningTriangle,
  medium: InfoCircle,
  low: CheckCircle,
};

const priorityColors: Record<string, string> = {
  high: 'text-red-400',
  medium: 'text-yellow-400',
  low: 'text-green-400',
};

export default function InsightCard({ insight }: InsightCardProps) {
  const IconComponent = iconMap[insight.icon] || LightBulb;
  const colors = categoryColors[insight.category] || categoryColors.general;
  const PriorityIcon = priorityIcons[insight.priority];
  const priorityColor = priorityColors[insight.priority];

  return (
    <div
      className={`${colors.bg} ${colors.border} border rounded-xl p-5
                  hover:shadow-lg transition-all duration-300`}
    >
      <div className="flex items-start gap-4">
        <div className={`${colors.text} p-2 rounded-lg bg-background/50`}>
          <IconComponent className="w-6 h-6" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="font-semibold text-foreground truncate">{insight.title}</h3>
            <PriorityIcon className={`w-4 h-4 ${priorityColor} flex-shrink-0`} />
          </div>

          <p className="text-foreground/70 text-sm mb-3">{insight.description}</p>

          {insight.dataPoint && (
            <div className="bg-background/50 rounded-lg px-3 py-2 mb-3 inline-block">
              <span className="text-xs text-foreground/50">Données : </span>
              <span className="text-sm font-medium text-primary">{insight.dataPoint}</span>
            </div>
          )}

          <div className="flex items-start gap-2 mt-3 p-3 bg-background/30 rounded-lg">
            <Archery className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
            <p className="text-sm text-foreground/80">{insight.actionable}</p>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <span
          className={`text-xs px-2 py-1 rounded-full ${colors.bg} ${colors.text} capitalize`}
        >
          {insight.category}
        </span>
        <span className={`text-xs ${priorityColor} capitalize`}>
          Priorité {insight.priority === 'high' ? 'haute' : insight.priority === 'medium' ? 'moyenne' : 'basse'}
        </span>
      </div>
    </div>
  );
}
