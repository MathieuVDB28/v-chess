'use client';

import { useState } from 'react';
import {
  Check,
  Clock,
  Book,
  Link as LinkIcon,
  Play,
  ArrowUpRight,
} from 'iconoir-react';
import { CurriculumLesson } from '@/types/curriculum';

interface LessonCardProps {
  lesson: CurriculumLesson;
  weekNumber: number;
  onToggleComplete: (lessonId: string, completed: boolean) => void;
  isLoading?: boolean;
}

export default function LessonCard({
  lesson,
  weekNumber,
  onToggleComplete,
  isLoading,
}: LessonCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const categoryColors: Record<string, string> = {
    tactics: 'text-red-400 bg-red-400/10',
    endgame: 'text-purple-400 bg-purple-400/10',
    strategy: 'text-blue-400 bg-blue-400/10',
    opening: 'text-yellow-400 bg-yellow-400/10',
    calculation: 'text-orange-400 bg-orange-400/10',
    pattern: 'text-pink-400 bg-pink-400/10',
    mixed: 'text-cyan-400 bg-cyan-400/10',
    review: 'text-green-400 bg-green-400/10',
    practice: 'text-emerald-400 bg-emerald-400/10',
  };

  const resourceIcons: Record<string, JSX.Element> = {
    lichess: <Play className="w-4 h-4" />,
    chesscom: <Play className="w-4 h-4" />,
    youtube: <Play className="w-4 h-4" />,
    article: <Book className="w-4 h-4" />,
    puzzle: <Play className="w-4 h-4" />,
    study: <Book className="w-4 h-4" />,
  };

  return (
    <div
      className={`border rounded-xl transition-all ${
        lesson.completed
          ? 'bg-green-500/5 border-green-500/20'
          : 'bg-card/30 border-cyan-500/10'
      }`}
    >
      {/* Header - always visible */}
      <div
        className="p-4 cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-start gap-3">
          {/* Checkbox */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleComplete(lesson.id, !lesson.completed);
            }}
            disabled={isLoading}
            className={`mt-1 w-5 h-5 rounded-md border-2 flex items-center justify-center
                       transition-all flex-shrink-0 ${
                         lesson.completed
                           ? 'bg-green-500 border-green-500'
                           : 'border-foreground/30 hover:border-cyan-400'
                       } ${isLoading ? 'opacity-50' : ''}`}
          >
            {lesson.completed && <Check className="w-3 h-3 text-white" />}
          </button>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h4
                className={`font-medium ${
                  lesson.completed ? 'text-foreground/60 line-through' : ''
                }`}
              >
                {lesson.title}
              </h4>
              <span
                className={`text-xs px-2 py-0.5 rounded-full ${
                  categoryColors[lesson.category] || 'text-foreground/60 bg-foreground/10'
                }`}
              >
                {lesson.category}
              </span>
            </div>

            <div className="flex items-center gap-3 text-sm text-foreground/60">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {lesson.duration}
              </span>
              {lesson.resources.length > 0 && (
                <span className="flex items-center gap-1">
                  <LinkIcon className="w-3 h-3" />
                  {lesson.resources.length} ressource{lesson.resources.length > 1 ? 's' : ''}
                </span>
              )}
            </div>
          </div>

          {/* Expand indicator */}
          <div
            className={`text-foreground/40 transition-transform ${
              isExpanded ? 'rotate-180' : ''
            }`}
          >
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Expanded content */}
      {isExpanded && (
        <div className="px-4 pb-4 pt-0 border-t border-foreground/10 mt-2 pt-4">
          {/* Description */}
          <p className="text-foreground/70 text-sm mb-4">{lesson.description}</p>

          {/* Objectives */}
          {lesson.objectives.length > 0 && (
            <div className="mb-4">
              <h5 className="text-sm font-medium text-foreground/80 mb-2">Objectifs :</h5>
              <ul className="space-y-1">
                {lesson.objectives.map((obj, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2 text-sm text-foreground/60"
                  >
                    <span className="text-cyan-400 mt-1">•</span>
                    {obj}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Resources */}
          {lesson.resources.length > 0 && (
            <div>
              <h5 className="text-sm font-medium text-foreground/80 mb-2">Ressources :</h5>
              <div className="space-y-2">
                {lesson.resources.map((resource) => (
                  <a
                    key={resource.id}
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-3 rounded-lg
                             bg-background/50 hover:bg-background/80
                             border border-foreground/10 hover:border-cyan-500/30
                             transition-all group"
                  >
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                        resource.type === 'youtube'
                          ? 'bg-red-500/20 text-red-400'
                          : resource.type === 'lichess'
                          ? 'bg-green-500/20 text-green-400'
                          : 'bg-cyan-500/20 text-cyan-400'
                      }`}
                    >
                      {resourceIcons[resource.type] || <LinkIcon className="w-4 h-4" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm text-foreground group-hover:text-cyan-400 transition-colors">
                        {resource.name}
                      </div>
                      {resource.creator && (
                        <div className="text-xs text-foreground/50">{resource.creator}</div>
                      )}
                    </div>
                    {resource.duration && (
                      <span className="text-xs text-foreground/50">{resource.duration}</span>
                    )}
                    <ArrowUpRight className="w-4 h-4 text-foreground/40 group-hover:text-cyan-400 transition-colors" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
