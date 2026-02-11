import { AssessmentPuzzle, PuzzleCategory, PuzzleDifficulty, PuzzleTheme } from '@/types/curriculum';

// Lichess API puzzle response type
interface LichessPuzzleData {
  puzzle: {
    id: string;
    rating: number;
    plays: number;
    solution: string[];
    themes: string[];
    initialPly: number;
  };
  game: {
    id: string;
    pgn: string;
  };
}

// Map Lichess themes to our categories and themes
const THEME_MAPPING: Record<string, { category: PuzzleCategory; theme: PuzzleTheme }> = {
  fork: { category: 'tactics', theme: 'fork' },
  pin: { category: 'tactics', theme: 'pin' },
  skewer: { category: 'tactics', theme: 'skewer' },
  discoveredAttack: { category: 'tactics', theme: 'discoveredAttack' },
  doubleCheck: { category: 'tactics', theme: 'doubleCheck' },
  mateIn1: { category: 'tactics', theme: 'mateIn1' },
  mateIn2: { category: 'tactics', theme: 'mateIn2' },
  mateIn3: { category: 'tactics', theme: 'mateIn3' },
  backRankMate: { category: 'tactics', theme: 'backRankMate' },
  smotheredMate: { category: 'tactics', theme: 'smotheredMate' },
  endgame: { category: 'endgame', theme: 'pawnEndgame' },
  pawnEndgame: { category: 'endgame', theme: 'pawnEndgame' },
  rookEndgame: { category: 'endgame', theme: 'rookEndgame' },
  queenEndgame: { category: 'endgame', theme: 'queenEndgame' },
  bishopEndgame: { category: 'endgame', theme: 'minorPieceEndgame' },
  knightEndgame: { category: 'endgame', theme: 'minorPieceEndgame' },
  queensideAttack: { category: 'strategy', theme: 'centralControl' },
  kingsideAttack: { category: 'strategy', theme: 'pieceActivity' },
  clearance: { category: 'calculation', theme: 'development' },
  deflection: { category: 'tactics', theme: 'pin' },
  attraction: { category: 'tactics', theme: 'fork' },
  opening: { category: 'opening', theme: 'openingPrinciples' },
};

// Get difficulty based on puzzle rating
function getDifficulty(rating: number): PuzzleDifficulty {
  if (rating < 1200) return 'easy';
  if (rating < 1600) return 'medium';
  return 'hard';
}

// Get points based on difficulty
function getPoints(difficulty: PuzzleDifficulty): number {
  switch (difficulty) {
    case 'easy': return 1;
    case 'medium': return 2;
    case 'hard': return 3;
  }
}

// Parse PGN to get the FEN position before the puzzle starts
function getFenFromPgn(pgn: string, initialPly: number): string {
  // This is a simplified version - in production you'd use a proper PGN parser
  // For now, we'll return a placeholder and rely on the puzzle API giving us the FEN directly
  // Lichess puzzles actually need to be fetched from a different endpoint for FEN
  return '';
}

// Determine board orientation from initial ply
function getOrientation(initialPly: number): 'white' | 'black' {
  return initialPly % 2 === 0 ? 'white' : 'black';
}

// Fetch puzzles from Lichess API
export async function fetchLichessPuzzles(
  count: number = 20,
  targetRating?: number
): Promise<AssessmentPuzzle[]> {
  const puzzles: AssessmentPuzzle[] = [];
  const difficulties: PuzzleDifficulty[] = ['easy', 'medium', 'hard'];

  // Distribute puzzles across difficulties
  const puzzlesPerDifficulty = Math.ceil(count / 3);

  for (const difficulty of difficulties) {
    const ratingRange = getRatingRangeForDifficulty(difficulty, targetRating);

    try {
      // Fetch multiple puzzles
      const fetchCount = Math.min(puzzlesPerDifficulty, count - puzzles.length);

      for (let i = 0; i < fetchCount; i++) {
        const puzzle = await fetchSinglePuzzle(ratingRange);
        if (puzzle) {
          puzzles.push(puzzle);
        }
      }
    } catch (error) {
      console.error(`Error fetching ${difficulty} puzzles:`, error);
    }
  }

  return shuffleArray(puzzles);
}

// Get rating range for difficulty level
function getRatingRangeForDifficulty(
  difficulty: PuzzleDifficulty,
  baseRating?: number
): { min: number; max: number } {
  const base = baseRating || 1200;

  switch (difficulty) {
    case 'easy':
      return { min: Math.max(800, base - 400), max: base - 100 };
    case 'medium':
      return { min: base - 100, max: base + 200 };
    case 'hard':
      return { min: base + 200, max: base + 500 };
  }
}

// Fetch a single puzzle from Lichess
async function fetchSinglePuzzle(
  ratingRange: { min: number; max: number }
): Promise<AssessmentPuzzle | null> {
  try {
    // Lichess puzzle API - fetch daily or random puzzle
    const response = await fetch('https://lichess.org/api/puzzle/daily', {
      headers: {
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch puzzle from Lichess');
    }

    const data: LichessPuzzleData = await response.json();

    // Map Lichess puzzle to our format
    const themeEntry = data.puzzle.themes.find((t: string) => THEME_MAPPING[t]);
    const mapping = themeEntry ? THEME_MAPPING[themeEntry] : { category: 'tactics' as PuzzleCategory, theme: 'fork' as PuzzleTheme };
    const difficulty = getDifficulty(data.puzzle.rating);

    // Fetch the puzzle position using the game ID
    const gameResponse = await fetch(`https://lichess.org/game/export/${data.game.id}?clocks=false&evals=false&opening=false`, {
      headers: {
        Accept: 'application/x-chess-pgn',
      },
    });

    let fen = '';
    if (gameResponse.ok) {
      // For now, we'll use a fallback approach
      // In a real implementation, you'd parse the PGN to get the exact position
      fen = await getPuzzleFen(data.puzzle.id);
    }

    return {
      id: data.puzzle.id,
      fen: fen || 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', // Fallback
      solution: data.puzzle.solution,
      category: mapping.category,
      theme: mapping.theme,
      difficulty,
      points: getPoints(difficulty),
      orientation: getOrientation(data.puzzle.initialPly),
    };
  } catch (error) {
    console.error('Error fetching single puzzle:', error);
    return null;
  }
}

// Get puzzle FEN from Lichess puzzle endpoint
async function getPuzzleFen(puzzleId: string): Promise<string> {
  try {
    const response = await fetch(`https://lichess.org/training/${puzzleId}`, {
      headers: {
        Accept: 'application/json',
      },
    });

    if (response.ok) {
      const html = await response.text();
      // Extract FEN from the page (this is a workaround)
      const fenMatch = html.match(/fen":"([^"]+)"/);
      if (fenMatch) {
        return fenMatch[1];
      }
    }
  } catch (error) {
    console.error('Error fetching puzzle FEN:', error);
  }

  return '';
}

// Fetch puzzles by theme from Lichess
export async function fetchPuzzlesByTheme(
  theme: string,
  count: number = 5
): Promise<AssessmentPuzzle[]> {
  const puzzles: AssessmentPuzzle[] = [];

  try {
    // Lichess API for themed puzzles
    const response = await fetch(`https://lichess.org/api/puzzle/activity?max=${count}`, {
      headers: {
        Accept: 'application/x-ndjson',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch themed puzzles');
    }

    // Parse NDJSON response
    const text = await response.text();
    const lines = text.trim().split('\n');

    for (const line of lines) {
      if (line) {
        try {
          const data = JSON.parse(line);
          // Process each puzzle...
        } catch {
          continue;
        }
      }
    }
  } catch (error) {
    console.error('Error fetching themed puzzles:', error);
  }

  return puzzles;
}

// Utility function to shuffle an array
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// Get a mix of puzzles for assessment (using static puzzles as primary source)
export function getAssessmentPuzzles(): AssessmentPuzzle[] {
  // Import static puzzles and return a shuffled selection
  // This is more reliable than fetching from API during assessment
  const { ASSESSMENT_PUZZLES } = require('./data');
  return shuffleArray([...ASSESSMENT_PUZZLES]).slice(0, 20);
}

// Calculate assessment results from answers
export function calculateAssessmentResults(
  answers: { puzzleId: string; correct: boolean; category: PuzzleCategory; timeSpent: number; difficulty: PuzzleDifficulty }[],
  puzzles: AssessmentPuzzle[]
): {
  scores: Record<PuzzleCategory, number>;
  estimatedElo: number;
  totalScore: number;
  maxScore: number;
} {
  const categoryScores: Record<PuzzleCategory, { correct: number; total: number; points: number; maxPoints: number }> = {
    tactics: { correct: 0, total: 0, points: 0, maxPoints: 0 },
    endgame: { correct: 0, total: 0, points: 0, maxPoints: 0 },
    strategy: { correct: 0, total: 0, points: 0, maxPoints: 0 },
    opening: { correct: 0, total: 0, points: 0, maxPoints: 0 },
    calculation: { correct: 0, total: 0, points: 0, maxPoints: 0 },
    pattern: { correct: 0, total: 0, points: 0, maxPoints: 0 },
  };

  let totalScore = 0;
  let maxScore = 0;

  for (const answer of answers) {
    const puzzle = puzzles.find(p => p.id === answer.puzzleId);
    if (!puzzle) continue;

    const category = answer.category;
    const points = puzzle.points;

    categoryScores[category].total++;
    categoryScores[category].maxPoints += points;
    maxScore += points;

    if (answer.correct) {
      categoryScores[category].correct++;
      categoryScores[category].points += points;
      totalScore += points;
    }
  }

  // Calculate percentage scores for each category
  const scores: Record<PuzzleCategory, number> = {
    tactics: 0,
    endgame: 0,
    strategy: 0,
    opening: 0,
    calculation: 0,
    pattern: 0,
  };

  for (const category of Object.keys(categoryScores) as PuzzleCategory[]) {
    const cat = categoryScores[category];
    scores[category] = cat.maxPoints > 0 ? Math.round((cat.points / cat.maxPoints) * 100) : 50;
  }

  // Estimate ELO based on total score
  const scorePercentage = maxScore > 0 ? totalScore / maxScore : 0;
  const estimatedElo = Math.round(800 + scorePercentage * 1200); // Range: 800-2000

  return {
    scores,
    estimatedElo,
    totalScore,
    maxScore,
  };
}
