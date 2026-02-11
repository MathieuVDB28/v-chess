'use client';

import { StarSolid, Trophy } from 'iconoir-react';
import dayjs from 'dayjs';
import 'dayjs/locale/fr';
import type { Milestone } from '@/types/stats';

dayjs.locale('fr');

interface MilestonesModalProps {
  milestones: Milestone[];
  onClose: () => void;
}

export default function MilestonesModal({ milestones, onClose }: MilestonesModalProps) {
  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-card border border-primary/20 rounded-2xl p-8 max-w-md w-full shadow-2xl shadow-primary/10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <StarSolid className="w-6 h-6 text-yellow-500" />
            <h3 className="text-2xl font-bold text-foreground">Jalons Atteints</h3>
          </div>
          <button
            onClick={onClose}
            className="text-foreground/60 hover:text-foreground transition-colors p-2 hover:bg-background/50 rounded-lg"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-6 h-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div className="space-y-3 max-h-96 overflow-y-auto">
          {milestones
            .sort((a, b) => b.rating - a.rating)
            .map((milestone, index) => (
              <div
                key={milestone.rating}
                className="bg-background/50 border border-primary/10 rounded-lg p-4 hover:border-primary/30 transition-all"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="bg-yellow-500/20 p-2 rounded-lg">
                      <Trophy className="w-5 h-5 text-yellow-500" />
                    </div>
                    <div>
                      <div className="text-lg font-bold text-foreground">
                        {milestone.rating} ELO
                      </div>
                      <div className="text-sm text-foreground/60">
                        {dayjs(milestone.date).format('DD MMMM YYYY')}
                      </div>
                    </div>
                  </div>
                  <div className="bg-primary/10 px-3 py-1 rounded-full">
                    <span className="text-xs font-medium text-primary">#{index + 1}</span>
                  </div>
                </div>
              </div>
            ))}
        </div>

        <div className="mt-6 pt-6 border-t border-primary/10">
          <p className="text-sm text-foreground/60 text-center">
            Vous avez franchi <span className="text-primary font-bold">{milestones.length}</span>{' '}
            jalon{milestones.length > 1 ? 's' : ''} de progression !
          </p>
        </div>
      </div>
    </div>
  );
}
