// Curriculum & Skill Assessment Types for V-Chess

// ============ Puzzle / Question Types ============

export type PuzzleCategory = 'tactics' | 'endgame' | 'strategy' | 'opening' | 'calculation' | 'pattern';
export type PuzzleDifficulty = 'easy' | 'medium' | 'hard';
export type PuzzleTheme =
  | 'fork'
  | 'pin'
  | 'skewer'
  | 'discoveredAttack'
  | 'doubleCheck'
  | 'mateIn1'
  | 'mateIn2'
  | 'mateIn3'
  | 'backRankMate'
  | 'smotheredMate'
  | 'pawnEndgame'
  | 'rookEndgame'
  | 'queenEndgame'
  | 'minorPieceEndgame'
  | 'opposition'
  | 'zugzwang'
  | 'centralControl'
  | 'pieceActivity'
  | 'weakSquares'
  | 'pawnStructure'
  | 'openingPrinciples'
  | 'development';

export interface AssessmentPuzzle {
  id: string;
  fen: string;
  solution: string[]; // Array of moves in UCI format (e.g., ['e2e4', 'Nf6'])
  category: PuzzleCategory;
  theme: PuzzleTheme;
  difficulty: PuzzleDifficulty;
  points: number; // 1 for easy, 2 for medium, 3 for hard
  orientation: 'white' | 'black'; // Which side to play
  hint?: string;
  explanation?: string;
}

export interface PuzzleAnswer {
  puzzleId: string;
  correct: boolean;
  userMove: string | null;
  timeSpent: number; // in seconds
  category: PuzzleCategory;
  difficulty: PuzzleDifficulty;
}

// ============ Assessment Results ============

export interface SkillScores {
  tactics: number;      // 0-100
  endgame: number;      // 0-100
  strategy: number;     // 0-100
  opening: number;      // 0-100
  calculation: number;  // 0-100
  pattern: number;      // 0-100
}

export interface SkillProfile {
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  estimatedEloRange: {
    min: number;
    max: number;
  };
}

export interface AssessmentResult {
  id: string;
  scores: SkillScores;
  estimatedElo: number;
  skillProfile: SkillProfile;
  totalQuestions: number;
  correctAnswers: number;
  avgTimePerQuestion: number;
  answers: PuzzleAnswer[];
  completedAt: string;
}

// ============ Curriculum Types ============

export type EloBracket =
  | 'beginner'      // < 1000
  | '1000-1200'
  | '1200-1400'
  | '1400-1600'
  | '1600-1800'
  | 'advanced';     // 1800+

export type ResourceType = 'lichess' | 'chesscom' | 'youtube' | 'article' | 'puzzle' | 'study';

export interface CurriculumResource {
  id: string;
  name: string;
  url: string;
  type: ResourceType;
  duration?: string; // e.g., "15 min", "1 hour"
  creator?: string;  // e.g., "GothamChess", "Naroditsky"
  thumbnail?: string;
}

export interface CurriculumLesson {
  id: string;
  title: string;
  description: string;
  category: PuzzleCategory | 'mixed' | 'review' | 'practice';
  duration: string;
  resources: CurriculumResource[];
  objectives: string[];
  completed?: boolean;
}

export interface CurriculumWeek {
  weekNumber: number;
  title: string;
  description: string;
  focusAreas: string[];
  lessons: CurriculumLesson[];
  milestone?: string; // What the user should achieve by end of week
  completed?: boolean;
  completedAt?: string;
}

export interface Curriculum {
  id: string;
  bracket: EloBracket;
  startElo: number;
  targetElo: number;
  title: string;
  description: string;
  weeks: CurriculumWeek[];
  totalDuration: string; // e.g., "6 weeks"
  createdAt: string;
}

// ============ Progress Types ============

export interface WeekProgressData {
  lessons: { [lessonId: string]: boolean };
  completedAt?: string;
}

export interface CurriculumProgressState {
  currentWeek: number;
  totalWeeks: number;
  weekProgress: { [weekNumber: number]: WeekProgressData };
  overallProgress: number; // 0-100 percentage
  startedAt: string;
  estimatedCompletion?: string;
}

// ============ AI Adjustment Types ============

export interface CurriculumAdjustment {
  type: 'reinforce' | 'accelerate' | 'add_content' | 'skip';
  category: PuzzleCategory;
  reason: string;
  suggestedResources?: CurriculumResource[];
  createdAt: string;
}

// ============ API Response Types ============

export interface AssessmentApiResponse {
  success: boolean;
  assessment?: AssessmentResult;
  error?: string;
}

export interface CurriculumApiResponse {
  success: boolean;
  curriculum?: Curriculum;
  progress?: CurriculumProgressState;
  adjustments?: CurriculumAdjustment[];
  error?: string;
}

export interface ProgressUpdateResponse {
  success: boolean;
  progress?: CurriculumProgressState;
  newAdjustments?: CurriculumAdjustment[];
  error?: string;
}

// ============ Lichess Puzzle API Types ============

export interface LichessPuzzle {
  puzzle: {
    id: string;
    rating: number;
    plays: number;
    solution: string[];
    themes: string[];
  };
  game: {
    id: string;
    pgn: string;
    clock: string;
  };
}

export interface LichessPuzzleResponse {
  puzzles: LichessPuzzle[];
}
