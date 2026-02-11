'use client';

import { useState, useCallback, useEffect } from 'react';
import { Chessboard } from 'react-chessboard';
import { Chess, Square } from 'chess.js';
import {
  Clock,
  Check,
  Xmark,
  ArrowRight,
  LightBulb,
  Play,
  Refresh,
} from 'iconoir-react';
import { AssessmentPuzzle, PuzzleAnswer } from '@/types/curriculum';

interface ChessboardQuizProps {
  puzzles: AssessmentPuzzle[];
  onComplete: (answers: PuzzleAnswer[]) => void;
  timePerPuzzle?: number; // seconds, 0 = no limit
}

export default function ChessboardQuiz({
  puzzles,
  onComplete,
  timePerPuzzle = 60,
}: ChessboardQuizProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<PuzzleAnswer[]>([]);
  const [game, setGame] = useState<Chess | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [lastMoveResult, setLastMoveResult] = useState<'correct' | 'incorrect' | null>(null);
  const [timeRemaining, setTimeRemaining] = useState(timePerPuzzle);
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [isStarted, setIsStarted] = useState(false);
  const [moveFrom, setMoveFrom] = useState<Square | null>(null);
  const [possibleMoves, setPossibleMoves] = useState<string[]>([]);

  const currentPuzzle = puzzles[currentIndex];
  const isFinished = currentIndex >= puzzles.length;

  // Initialize chess instance for current puzzle
  useEffect(() => {
    if (currentPuzzle && isStarted) {
      const chess = new Chess(currentPuzzle.fen);
      setGame(chess);
      setShowHint(false);
      setShowExplanation(false);
      setLastMoveResult(null);
      setTimeRemaining(timePerPuzzle);
      setStartTime(Date.now());
      setMoveFrom(null);
      setPossibleMoves([]);
    }
  }, [currentIndex, currentPuzzle, timePerPuzzle, isStarted]);

  // Timer countdown
  useEffect(() => {
    if (!isStarted || isFinished || lastMoveResult || timePerPuzzle === 0) return;

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          // Time's up - mark as incorrect
          handleTimeout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isStarted, isFinished, lastMoveResult, currentIndex, timePerPuzzle]);

  const handleTimeout = useCallback(() => {
    if (!currentPuzzle || lastMoveResult) return;

    const timeSpent = Math.round((Date.now() - startTime) / 1000);
    const answer: PuzzleAnswer = {
      puzzleId: currentPuzzle.id,
      correct: false,
      userMove: null,
      timeSpent,
      category: currentPuzzle.category,
      difficulty: currentPuzzle.difficulty,
    };

    setAnswers(prev => [...prev, answer]);
    setLastMoveResult('incorrect');
  }, [currentPuzzle, startTime, lastMoveResult]);

  const handleMoveAttempt = useCallback(
    (sourceSquare: Square, targetSquare: Square) => {
      if (!game || !currentPuzzle || lastMoveResult) return false;

      const move = `${sourceSquare}${targetSquare}`;
      const expectedMove = currentPuzzle.solution[0]; // First move of solution

      // Try to make the move
      try {
        const result = game.move({
          from: sourceSquare,
          to: targetSquare,
          promotion: 'q', // Always promote to queen for simplicity
        });

        if (!result) return false;

        const timeSpent = Math.round((Date.now() - startTime) / 1000);
        const isCorrect = move === expectedMove || result.lan === expectedMove ||
                          `${result.from}${result.to}` === expectedMove;

        const answer: PuzzleAnswer = {
          puzzleId: currentPuzzle.id,
          correct: isCorrect,
          userMove: move,
          timeSpent,
          category: currentPuzzle.category,
          difficulty: currentPuzzle.difficulty,
        };

        setAnswers(prev => [...prev, answer]);
        setLastMoveResult(isCorrect ? 'correct' : 'incorrect');
        setGame(new Chess(game.fen())); // Update game state

        // Clear selection
        setMoveFrom(null);
        setPossibleMoves([]);

        return true;
      } catch {
        return false;
      }
    },
    [game, currentPuzzle, startTime, lastMoveResult]
  );

  const handleSquareClick = (square: Square) => {
    if (!game || lastMoveResult) return;

    // If no piece selected yet
    if (!moveFrom) {
      const piece = game.get(square);
      if (piece && piece.color === game.turn()) {
        setMoveFrom(square);
        // Get possible moves for this piece
        const moves = game.moves({ square, verbose: true });
        setPossibleMoves(moves.map(m => m.to));
      }
      return;
    }

    // If clicking on the same square, deselect
    if (moveFrom === square) {
      setMoveFrom(null);
      setPossibleMoves([]);
      return;
    }

    // Try to make the move
    const success = handleMoveAttempt(moveFrom, square);
    if (!success) {
      // If invalid move, check if clicking on another own piece
      const piece = game.get(square);
      if (piece && piece.color === game.turn()) {
        setMoveFrom(square);
        const moves = game.moves({ square, verbose: true });
        setPossibleMoves(moves.map(m => m.to));
      } else {
        setMoveFrom(null);
        setPossibleMoves([]);
      }
    }
  };

  const goToNextPuzzle = () => {
    if (currentIndex < puzzles.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      // All puzzles completed
      onComplete(answers);
    }
  };

  const startQuiz = () => {
    setIsStarted(true);
  };

  // Custom square styles
  const customSquareStyles: Record<string, React.CSSProperties> = {};

  if (moveFrom) {
    customSquareStyles[moveFrom] = {
      backgroundColor: 'rgba(255, 255, 0, 0.4)',
    };
  }

  for (const square of possibleMoves) {
    customSquareStyles[square] = {
      background:
        'radial-gradient(circle, rgba(0, 128, 0, 0.4) 25%, transparent 25%)',
    };
  }

  // Start screen
  if (!isStarted) {
    return (
      <div className="bg-card/50 backdrop-blur-sm border border-cyan-500/10 rounded-xl p-8 text-center">
        <div className="max-w-lg mx-auto">
          <h2 className="text-2xl font-bold mb-4">Évaluation de Niveau</h2>
          <p className="text-foreground/70 mb-6">
            Vous allez résoudre {puzzles.length} positions pour évaluer vos compétences.
            Chaque position teste un aspect différent du jeu : tactiques, finales, stratégie.
          </p>

          <div className="flex flex-col gap-4 mb-8">
            <div className="flex items-center gap-3 text-foreground/70">
              <Clock className="w-5 h-5 text-cyan-400" />
              <span>
                {timePerPuzzle > 0
                  ? `${timePerPuzzle} secondes par position`
                  : 'Pas de limite de temps'}
              </span>
            </div>
            <div className="flex items-center gap-3 text-foreground/70">
              <Check className="w-5 h-5 text-green-400" />
              <span>Cliquez sur une pièce puis sur la case de destination</span>
            </div>
            <div className="flex items-center gap-3 text-foreground/70">
              <LightBulb className="w-5 h-5 text-yellow-400" />
              <span>Des indices sont disponibles (mais réduisent les points)</span>
            </div>
          </div>

          <button
            onClick={startQuiz}
            className="flex items-center gap-2 px-6 py-3 mx-auto rounded-xl
                     bg-cyan-500 hover:bg-cyan-600 text-white font-medium
                     transition-all"
          >
            <Play className="w-5 h-5" />
            Commencer l&apos;évaluation
          </button>
        </div>
      </div>
    );
  }

  // Quiz completed
  if (isFinished) {
    const correctCount = answers.filter(a => a.correct).length;
    return (
      <div className="bg-card/50 backdrop-blur-sm border border-cyan-500/10 rounded-xl p-8 text-center">
        <div className="max-w-lg mx-auto">
          <h2 className="text-2xl font-bold mb-4">Évaluation terminée !</h2>
          <p className="text-foreground/70 mb-6">
            Vous avez répondu correctement à {correctCount} questions sur {puzzles.length}.
          </p>
          <div className="w-full bg-background/50 rounded-full h-4 overflow-hidden mb-8">
            <div
              className="bg-gradient-to-r from-cyan-500 to-green-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${(correctCount / puzzles.length) * 100}%` }}
            />
          </div>
          <p className="text-foreground/60 text-sm">
            Analyse des résultats en cours...
          </p>
        </div>
      </div>
    );
  }

  // Current puzzle
  return (
    <div className="space-y-4">
      {/* Progress bar */}
      <div className="flex items-center justify-between mb-4">
        <div className="text-foreground/70">
          Question {currentIndex + 1} / {puzzles.length}
        </div>
        <div className="flex items-center gap-4">
          {timePerPuzzle > 0 && (
            <div
              className={`flex items-center gap-2 px-3 py-1 rounded-lg ${
                timeRemaining <= 10
                  ? 'bg-red-500/20 text-red-400'
                  : 'bg-background/50 text-foreground/70'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span className="font-mono">{timeRemaining}s</span>
            </div>
          )}
          <div className="text-sm">
            <span className={`px-2 py-1 rounded-lg ${
              currentPuzzle.difficulty === 'easy' ? 'bg-green-500/20 text-green-400' :
              currentPuzzle.difficulty === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
              'bg-red-500/20 text-red-400'
            }`}>
              {currentPuzzle.difficulty === 'easy' ? 'Facile' :
               currentPuzzle.difficulty === 'medium' ? 'Moyen' : 'Difficile'}
            </span>
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-background/50 rounded-full h-2 overflow-hidden">
        <div
          className="bg-gradient-to-r from-cyan-500 to-green-500 h-full transition-all duration-300"
          style={{ width: `${((currentIndex) / puzzles.length) * 100}%` }}
        />
      </div>

      {/* Puzzle info */}
      <div className="bg-card/50 backdrop-blur-sm border border-cyan-500/10 rounded-xl p-4">
        <div className="flex items-center gap-2 text-foreground/70 text-sm mb-2">
          <span className="capitalize">{currentPuzzle.category}</span>
          <span>•</span>
          <span>
            {currentPuzzle.orientation === 'white' ? 'Trait aux Blancs' : 'Trait aux Noirs'}
          </span>
        </div>
        <p className="text-foreground font-medium">
          Trouvez le meilleur coup !
        </p>
      </div>

      {/* Chessboard */}
      <div className="max-w-md mx-auto">
        <Chessboard
          position={game?.fen() || currentPuzzle.fen}
          onSquareClick={handleSquareClick}
          onPieceDrop={(source, target) => {
            if (lastMoveResult) return false;
            return handleMoveAttempt(source as Square, target as Square);
          }}
          boardOrientation={currentPuzzle.orientation}
          customSquareStyles={customSquareStyles}
          customBoardStyle={{
            borderRadius: '8px',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3)',
          }}
          customDarkSquareStyle={{ backgroundColor: '#4a5568' }}
          customLightSquareStyle={{ backgroundColor: '#718096' }}
        />
      </div>

      {/* Result feedback */}
      {lastMoveResult && (
        <div
          className={`p-4 rounded-xl ${
            lastMoveResult === 'correct'
              ? 'bg-green-500/20 border border-green-500/30'
              : 'bg-red-500/20 border border-red-500/30'
          }`}
        >
          <div className="flex items-center gap-3 mb-2">
            {lastMoveResult === 'correct' ? (
              <>
                <Check className="w-6 h-6 text-green-400" />
                <span className="font-semibold text-green-400">Correct !</span>
              </>
            ) : (
              <>
                <Xmark className="w-6 h-6 text-red-400" />
                <span className="font-semibold text-red-400">Incorrect</span>
              </>
            )}
          </div>

          {currentPuzzle.explanation && (
            <p className="text-foreground/70 text-sm mb-4">
              {currentPuzzle.explanation}
            </p>
          )}

          <button
            onClick={goToNextPuzzle}
            className="flex items-center gap-2 px-4 py-2 rounded-lg
                     bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400
                     transition-all"
          >
            {currentIndex < puzzles.length - 1 ? (
              <>
                <span>Question suivante</span>
                <ArrowRight className="w-4 h-4" />
              </>
            ) : (
              <>
                <span>Voir les résultats</span>
                <Check className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      )}

      {/* Hint button */}
      {!lastMoveResult && currentPuzzle.hint && (
        <div className="flex justify-center">
          {!showHint ? (
            <button
              onClick={() => setShowHint(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg
                       bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-400
                       text-sm transition-all"
            >
              <LightBulb className="w-4 h-4" />
              Voir l&apos;indice
            </button>
          ) : (
            <div className="px-4 py-2 rounded-lg bg-yellow-500/10 text-yellow-400 text-sm">
              <span className="font-medium">Indice :</span> {currentPuzzle.hint}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
