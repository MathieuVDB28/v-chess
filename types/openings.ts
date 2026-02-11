// ============ Opening Tree ============

export interface OpeningNodeStats {
  games: number;
  wins: number;
  losses: number;
  draws: number;
  winrate: number;
  avgOpponentRating: number;
}

export interface OpeningTreeNode {
  move: string; // SAN notation e.g. "e4"
  eco: string;
  name: string;
  stats: OpeningNodeStats;
  children: OpeningTreeNode[];
  depth: number;
}

// ============ Repertoire ============

export interface RepertoireMetadata {
  gamesAnalyzed: number;
  dateRange: { from: string; to: string };
  lastUpdated: string;
}

export interface OpeningRepertoireData {
  id: string;
  color: 'white' | 'black';
  tree: OpeningTreeNode;
  metadata: RepertoireMetadata | null;
  lines: OpeningLineData[];
  updatedAt: string;
}

export interface OpeningLineData {
  id: string;
  eco: string;
  name: string;
  color: 'white' | 'black';
  moves: string;
  depth: number;
  stats: OpeningNodeStats;
  isMainLine: boolean;
  flashcard?: FlashcardData | null;
}

// ============ Flashcards (SM-2 Spaced Repetition) ============

export type FlashcardGrade = 0 | 1 | 2 | 3 | 4 | 5;
// 0 = complete blackout
// 1 = incorrect, but remembered upon seeing answer
// 2 = incorrect, but answer seemed easy to recall
// 3 = correct with serious difficulty
// 4 = correct with some hesitation
// 5 = perfect response

export type MasteryLevel = 'new' | 'learning' | 'reviewing' | 'mastered';

export interface FlashcardData {
  id: string;
  openingLineId: string;
  easinessFactor: number;
  interval: number; // days
  repetitions: number;
  nextReviewDate: string;
  lastReviewDate: string | null;
  totalReviews: number;
  correctReviews: number;
  masteryLevel: MasteryLevel;
}

export interface FlashcardStats {
  totalCards: number;
  dueToday: number;
  mastered: number;
  learning: number;
  newCards: number;
  averageAccuracy: number;
}

export interface SM2Result {
  easinessFactor: number;
  interval: number;
  repetitions: number;
}

// ============ AI Suggestions ============

export interface OpeningSuggestion {
  eco: string;
  name: string;
  reason: string;
  suitability: 'high' | 'medium' | 'low';
  keyMoves: string;
  resources: { name: string; url: string }[];
}

export interface RepertoireWeakness {
  area: string;
  description: string;
  severity: 'high' | 'medium' | 'low';
}

export interface RepertoireSuggestionsAnalysis {
  weaknesses: RepertoireWeakness[];
  suggestions: OpeningSuggestion[];
  generalAdvice: string[];
}

// ============ Opponent Prep ============

export interface OpponentOpeningEntry {
  eco: string;
  name: string;
  games: number;
  winrate: number;
  frequency: number; // percentage
  moves: string;
}

export interface SurpriseLine {
  eco: string;
  name: string;
  moves: string;
  reason: string;
  expectedAdvantage: string;
}

export interface OpponentPrepAnalysis {
  opponentName: string;
  gamesAnalyzed: number;
  repertoire: {
    asWhite: OpponentOpeningEntry[];
    asBlack: OpponentOpeningEntry[];
  };
  weaknesses: string[];
  surpriseLines: SurpriseLine[];
  recommendations: string[];
}

// ============ API Response Types ============

export interface RepertoireResponse {
  success: boolean;
  repertoires?: OpeningRepertoireData[];
  error?: string;
  upgrade?: boolean;
  remaining?: number | null;
}

export interface LinesResponse {
  success: boolean;
  lines?: OpeningLineData[];
  error?: string;
}

export interface FlashcardsResponse {
  success: boolean;
  cards?: (FlashcardData & { line: OpeningLineData })[];
  stats?: FlashcardStats;
  error?: string;
  upgrade?: boolean;
}

export interface SuggestionsResponse {
  success: boolean;
  analysis?: RepertoireSuggestionsAnalysis;
  error?: string;
  upgrade?: boolean;
  remaining?: number | null;
}

export interface OpponentPrepResponse {
  success: boolean;
  prep?: OpponentPrepAnalysis;
  error?: string;
  upgrade?: boolean;
  remaining?: number | null;
}
