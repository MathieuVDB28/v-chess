'use client';

import { useState } from 'react';
import { FlashcardData, FlashcardGrade, OpeningLineData } from '@/types/openings';
import MoveSequence from './MoveSequence';
import { Check, Xmark, Eye, Undo } from 'iconoir-react';

interface FlashcardQuizProps {
  cards: (FlashcardData & { line: OpeningLineData })[];
  onGrade: (flashcardId: string, grade: FlashcardGrade) => Promise<void>;
  onComplete: () => void;
}

export default function FlashcardQuiz({ cards, onGrade, onComplete }: FlashcardQuizProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [isGrading, setIsGrading] = useState(false);
  const [reviewed, setReviewed] = useState(0);

  if (cards.length === 0) {
    return (
      <div className="bg-card/50 backdrop-blur-sm border border-emerald-500/10 rounded-xl p-12 text-center">
        <Check className="w-16 h-16 text-green-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">Toutes les cartes ont été révisées !</h3>
        <p className="text-foreground/60">Revenez plus tard pour de nouvelles révisions.</p>
      </div>
    );
  }

  if (currentIndex >= cards.length) {
    return (
      <div className="bg-card/50 backdrop-blur-sm border border-emerald-500/10 rounded-xl p-12 text-center">
        <Check className="w-16 h-16 text-green-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">Session terminée !</h3>
        <p className="text-foreground/60 mb-4">{reviewed} carte(s) révisée(s)</p>
        <button
          onClick={onComplete}
          className="px-4 py-2 bg-emerald-500/20 text-emerald-400 rounded-lg hover:bg-emerald-500/30 transition-colors"
        >
          Retour
        </button>
      </div>
    );
  }

  const card = cards[currentIndex];
  const moves = card.line.moves.split(/\s+/).filter(Boolean);

  // Show all moves except the last one as the "question"
  // The last move is the "answer"
  const questionMoves = moves.slice(0, -1).join(' ');
  const answerMove = moves[moves.length - 1] || '';
  const fullMoves = moves.join(' ');

  const handleGrade = async (grade: FlashcardGrade) => {
    setIsGrading(true);
    try {
      await onGrade(card.id, grade);
      setReviewed(r => r + 1);
      setShowAnswer(false);
      setCurrentIndex(i => i + 1);
    } finally {
      setIsGrading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Progress */}
      <div className="flex items-center justify-between mb-4 text-sm text-foreground/50">
        <span>Carte {currentIndex + 1} / {cards.length}</span>
        <span>{reviewed} révisée(s)</span>
      </div>
      <div className="w-full h-1.5 bg-foreground/10 rounded-full mb-6">
        <div
          className="h-full bg-emerald-500 rounded-full transition-all"
          style={{ width: `${((currentIndex) / cards.length) * 100}%` }}
        />
      </div>

      {/* Card */}
      <div className="bg-card/50 backdrop-blur-sm border border-emerald-500/10 rounded-xl p-6">
        {/* Opening info */}
        <div className="flex items-center gap-2 mb-4">
          {card.line.eco && (
            <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 text-xs font-mono rounded">
              {card.line.eco}
            </span>
          )}
          <span className="text-sm text-foreground/60">{card.line.name}</span>
          <div className={`w-3 h-3 rounded-full ml-auto ${
            card.line.color === 'white' ? 'bg-white' : 'bg-gray-800 border border-foreground/20'
          }`} />
        </div>

        {/* Question: moves without last one */}
        <div className="mb-6">
          <p className="text-xs text-foreground/40 mb-2">Quelle est la suite ?</p>
          <div className="bg-background/50 rounded-lg p-4">
            <MoveSequence moves={questionMoves} />
            <span className="text-emerald-400 font-bold ml-2 text-lg">?</span>
          </div>
        </div>

        {/* Answer */}
        {showAnswer ? (
          <div className="mb-6">
            <p className="text-xs text-foreground/40 mb-2">Réponse</p>
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-4">
              <MoveSequence moves={fullMoves} highlightLast />
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowAnswer(true)}
            className="w-full py-3 bg-foreground/5 hover:bg-foreground/10 border border-foreground/10
                       rounded-lg text-foreground/60 flex items-center justify-center gap-2 transition-colors mb-6"
          >
            <Eye className="w-5 h-5" />
            Voir la réponse
          </button>
        )}

        {/* Grading buttons */}
        {showAnswer && (
          <div className="grid grid-cols-4 gap-2">
            <button
              onClick={() => handleGrade(0)}
              disabled={isGrading}
              className="py-3 px-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400
                         border border-red-500/20 transition-colors disabled:opacity-50 flex flex-col items-center gap-1"
            >
              <Xmark className="w-5 h-5" />
              <span className="text-xs">À revoir</span>
            </button>
            <button
              onClick={() => handleGrade(3)}
              disabled={isGrading}
              className="py-3 px-2 rounded-lg bg-orange-500/10 hover:bg-orange-500/20 text-orange-400
                         border border-orange-500/20 transition-colors disabled:opacity-50 flex flex-col items-center gap-1"
            >
              <Undo className="w-5 h-5" />
              <span className="text-xs">Difficile</span>
            </button>
            <button
              onClick={() => handleGrade(4)}
              disabled={isGrading}
              className="py-3 px-2 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-400
                         border border-blue-500/20 transition-colors disabled:opacity-50 flex flex-col items-center gap-1"
            >
              <Check className="w-5 h-5" />
              <span className="text-xs">Bien</span>
            </button>
            <button
              onClick={() => handleGrade(5)}
              disabled={isGrading}
              className="py-3 px-2 rounded-lg bg-green-500/10 hover:bg-green-500/20 text-green-400
                         border border-green-500/20 transition-colors disabled:opacity-50 flex flex-col items-center gap-1"
            >
              <Check className="w-5 h-5" />
              <span className="text-xs">Facile</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
