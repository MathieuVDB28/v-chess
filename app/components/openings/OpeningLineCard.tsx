'use client';

import { OpeningLineData } from '@/types/openings';
import WinrateBar from './WinrateBar';
import MoveSequence from './MoveSequence';
import { Star, StarSolid, Plus } from 'iconoir-react';

interface OpeningLineCardProps {
  line: OpeningLineData;
  onToggleMainLine: (lineId: string, isMainLine: boolean) => void;
  onCreateFlashcard: (lineId: string) => void;
}

export default function OpeningLineCard({ line, onToggleMainLine, onCreateFlashcard }: OpeningLineCardProps) {
  const masteryColors: Record<string, string> = {
    new: 'bg-foreground/10 text-foreground/50',
    learning: 'bg-blue-500/20 text-blue-400',
    reviewing: 'bg-yellow-500/20 text-yellow-400',
    mastered: 'bg-green-500/20 text-green-400',
  };

  const masteryLabels: Record<string, string> = {
    new: 'Nouveau',
    learning: 'En apprentissage',
    reviewing: 'En révision',
    mastered: 'Maîtrisé',
  };

  return (
    <div className={`bg-card/50 backdrop-blur-sm border rounded-xl p-4 transition-all hover:border-emerald-500/30 ${
      line.isMainLine ? 'border-emerald-500/20' : 'border-foreground/10'
    }`}>
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          {line.eco && (
            <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 text-xs font-mono rounded">
              {line.eco}
            </span>
          )}
          <h4 className="text-sm font-semibold text-foreground truncate max-w-[200px]">{line.name}</h4>
          {line.isMainLine && (
            <span className="px-2 py-0.5 bg-yellow-500/20 text-yellow-400 text-xs rounded">
              Ligne principale
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            onClick={() => onToggleMainLine(line.id, !line.isMainLine)}
            className="p-1 hover:bg-foreground/10 rounded transition-colors"
            title={line.isMainLine ? 'Retirer de la ligne principale' : 'Marquer comme ligne principale'}
          >
            {line.isMainLine
              ? <StarSolid className="w-4 h-4 text-yellow-400" />
              : <Star className="w-4 h-4 text-foreground/30" />
            }
          </button>
          {!line.flashcard && (
            <button
              onClick={() => onCreateFlashcard(line.id)}
              className="p-1 hover:bg-foreground/10 rounded transition-colors"
              title="Créer une flashcard"
            >
              <Plus className="w-4 h-4 text-foreground/50 hover:text-emerald-400" />
            </button>
          )}
        </div>
      </div>

      <div className="mb-3">
        <MoveSequence moves={line.moves} maxMoves={12} />
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="flex-1">
          <WinrateBar
            wins={line.stats.wins}
            draws={line.stats.draws}
            losses={line.stats.losses}
            height="h-2"
          />
        </div>
        <div className="flex items-center gap-3 text-xs text-foreground/50 flex-shrink-0">
          <span>{line.stats.games} parties</span>
          <span>~{line.stats.avgOpponentRating} ELO</span>
        </div>
      </div>

      {line.flashcard && (
        <div className="mt-2 pt-2 border-t border-foreground/5">
          <span className={`text-xs px-2 py-0.5 rounded ${masteryColors[line.flashcard.masteryLevel]}`}>
            {masteryLabels[line.flashcard.masteryLevel]}
          </span>
        </div>
      )}
    </div>
  );
}
