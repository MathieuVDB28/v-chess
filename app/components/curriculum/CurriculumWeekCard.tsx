'use client';

import { useState } from 'react';
import { Check, Lock, Trophy, NavArrowDown } from 'iconoir-react';
import LessonCard from './LessonCard';
import { CurriculumWeek } from '@/types/curriculum';

interface CurriculumWeekCardProps {
  week: CurriculumWeek;
  isCurrentWeek: boolean;
  isLocked: boolean;
  onToggleLessonComplete: (weekNumber: number, lessonId: string, completed: boolean) => void;
  isLoading?: boolean;
}

export default function CurriculumWeekCard({
  week,
  isCurrentWeek,
  isLocked,
  onToggleLessonComplete,
  isLoading,
}: CurriculumWeekCardProps) {
  const [isExpanded, setIsExpanded] = useState(isCurrentWeek);

  const completedLessons = week.lessons.filter(l => l.completed).length;
  const totalLessons = week.lessons.length;
  const progressPercent = (completedLessons / totalLessons) * 100;
  const isComplete = completedLessons === totalLessons;

  return (
    <div
      className={`border rounded-xl overflow-hidden transition-all ${
        isLocked
          ? 'opacity-60 border-foreground/10'
          : isCurrentWeek
          ? 'border-cyan-500/30 shadow-lg shadow-cyan-500/10'
          : isComplete
          ? 'border-green-500/30'
          : 'border-cyan-500/10'
      }`}
    >
      {/* Week Header */}
      <div
        className={`p-4 cursor-pointer ${
          isCurrentWeek
            ? 'bg-cyan-500/10'
            : isComplete
            ? 'bg-green-500/5'
            : 'bg-card/50'
        }`}
        onClick={() => !isLocked && setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Week number badge */}
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${
                isLocked
                  ? 'bg-foreground/10 text-foreground/40'
                  : isComplete
                  ? 'bg-green-500 text-white'
                  : isCurrentWeek
                  ? 'bg-cyan-500 text-white'
                  : 'bg-foreground/10 text-foreground/60'
              }`}
            >
              {isComplete ? (
                <Check className="w-5 h-5" />
              ) : isLocked ? (
                <Lock className="w-4 h-4" />
              ) : (
                week.weekNumber
              )}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-foreground">{week.title}</h3>
                {isCurrentWeek && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-400">
                    Semaine en cours
                  </span>
                )}
                {isComplete && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/20 text-green-400">
                    Terminée
                  </span>
                )}
              </div>
              <p className="text-sm text-foreground/60">{week.description}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Progress */}
            <div className="hidden sm:flex items-center gap-2">
              <div className="w-24 h-2 bg-background/50 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    isComplete ? 'bg-green-500' : 'bg-cyan-500'
                  }`}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <span className="text-sm text-foreground/60">
                {completedLessons}/{totalLessons}
              </span>
            </div>

            {/* Expand icon */}
            {!isLocked && (
              <NavArrowDown
                className={`w-5 h-5 text-foreground/40 transition-transform ${
                  isExpanded ? 'rotate-180' : ''
                }`}
              />
            )}
          </div>
        </div>

        {/* Focus areas */}
        {week.focusAreas.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {week.focusAreas.map((area, index) => (
              <span
                key={index}
                className="text-xs px-2 py-1 rounded-lg bg-foreground/5 text-foreground/60"
              >
                {area}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Expanded content */}
      {isExpanded && !isLocked && (
        <div className="p-4 border-t border-foreground/10 bg-background/30">
          {/* Milestone */}
          {week.milestone && (
            <div className="flex items-center gap-3 p-3 mb-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20">
              <Trophy className="w-5 h-5 text-yellow-400 flex-shrink-0" />
              <div>
                <span className="text-xs font-medium text-yellow-400 uppercase">
                  Objectif de la semaine
                </span>
                <p className="text-sm text-foreground/80">{week.milestone}</p>
              </div>
            </div>
          )}

          {/* Lessons */}
          <div className="space-y-3">
            {week.lessons.map((lesson) => (
              <LessonCard
                key={lesson.id}
                lesson={lesson}
                weekNumber={week.weekNumber}
                onToggleComplete={(lessonId, completed) =>
                  onToggleLessonComplete(week.weekNumber, lessonId, completed)
                }
                isLoading={isLoading}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
