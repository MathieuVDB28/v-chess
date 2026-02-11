// AI Coach Types for V-Chess

// ============ Style Analysis ============

export type PlayingStyleType = 'aggressive' | 'defensive' | 'balanced';
export type TimeManagementLevel = 'excellent' | 'good' | 'average' | 'poor';

export interface StyleAnalysis {
  playingStyle: PlayingStyleType;
  styleDescription: string;

  // Skill levels (1-10 scale)
  tacticalLevel: number;
  positionalLevel: number;
  endgameLevel: number;
  openingKnowledge: number;
  timeManagementScore: number;

  timeManagement: TimeManagementLevel;

  strengths: string[];
  weaknesses: string[];

  patterns: {
    zeitnot: boolean; // Time trouble tendency
    blunderProne: boolean;
    openingWeaknesses: string[];
    endgameWeaknesses: string[];
    commonMistakes: string[];
  };

  recommendations: string[];

  // Radar chart data
  radarData: {
    tactical: number;
    positional: number;
    endgame: number;
    opening: number;
    timeManagement: number;
    consistency: number;
  };
}

// ============ Insights ============

export type InsightCategory = 'time' | 'opening' | 'tactics' | 'endgame' | 'psychology' | 'general';
export type InsightPriority = 'high' | 'medium' | 'low';

export interface Insight {
  id: string;
  category: InsightCategory;
  priority: InsightPriority;
  icon: string; // Icon name from iconoir
  title: string;
  description: string;
  actionable: string; // What the user can do about it
  dataPoint?: string; // Supporting data (e.g., "65% winrate with e4")
}

export interface InsightsAnalysis {
  insights: Insight[];
  generatedAt: string;
  gamesAnalyzed: number;
  dateRange: {
    from: string;
    to: string;
  };
}

// ============ Training Plan ============

export type TrainingType = 'puzzles' | 'opening' | 'endgame' | 'analysis' | 'play' | 'rest';

export interface TrainingResource {
  name: string;
  url: string;
  type: 'lichess' | 'chesscom' | 'youtube' | 'article' | 'other';
}

export interface TrainingDay {
  day: number; // 1-7 (Monday-Sunday)
  dayName: string;
  type: TrainingType;
  title: string;
  description: string;
  duration: string; // e.g., "30 min", "1 hour"
  resources: TrainingResource[];
  completed: boolean;
}

export interface TrainingPlan {
  id: string;
  weekOf: string; // ISO date of Monday
  goal: string; // Main goal for the week
  currentRating: number;
  targetRating: number;
  focusAreas: string[];
  days: TrainingDay[];
  tips: string[];
  generatedAt: string;
}

// ============ Game Analysis Data ============

export interface GameForAnalysis {
  endTime: number;
  timeClass: string;
  playerColor: 'white' | 'black';
  playerRating: number;
  opponentRating: number;
  result: 'win' | 'loss' | 'draw';
  resultReason: string; // 'checkmate', 'timeout', 'resignation', etc.
  opening: string;
  eco: string;
  pgn: string;
  url: string;
  moveCount: number;
}

export interface AggregatedStats {
  totalGames: number;
  wins: number;
  losses: number;
  draws: number;
  winrate: number;

  // By time control
  byTimeClass: {
    [key: string]: {
      games: number;
      wins: number;
      losses: number;
      draws: number;
      winrate: number;
      avgRating: number;
    };
  };

  // By color
  asWhite: {
    games: number;
    wins: number;
    winrate: number;
  };
  asBlack: {
    games: number;
    wins: number;
    winrate: number;
  };

  // Openings
  topOpenings: {
    name: string;
    eco: string;
    games: number;
    wins: number;
    winrate: number;
  }[];

  // Time patterns
  hourlyPerformance: {
    hour: number;
    games: number;
    winrate: number;
  }[];

  // Result patterns
  resultReasons: {
    reason: string;
    count: number;
    percentage: number;
  }[];

  // Rating change
  ratingTrend: {
    start: number;
    end: number;
    change: number;
    direction: 'up' | 'down' | 'stable';
  };

  // Game length
  avgMoveCount: number;
  shortGames: number; // < 20 moves
  longGames: number; // > 50 moves
}

// ============ API Response Types ============

export interface AnalyzeStyleResponse {
  success: boolean;
  analysis?: StyleAnalysis;
  metadata?: {
    gamesAnalyzed: number;
    dateRange: { from: string; to: string };
    generatedAt: string;
  };
  error?: string;
  upgrade?: boolean; // If user needs to upgrade plan
  remaining?: number | null; // Remaining analyses for free tier
}

export interface InsightsResponse {
  success: boolean;
  insights?: InsightsAnalysis;
  error?: string;
  upgrade?: boolean;
  remaining?: number | null;
}

export interface TrainingPlanResponse {
  success: boolean;
  plan?: TrainingPlan;
  error?: string;
  upgrade?: boolean;
  remaining?: number | null;
}

// ============ Quota Types ============

export interface AIQuotaStatus {
  used: number;
  limit: number | null; // null = unlimited
  remaining: number | null;
  resetsAt: string;
  isUnlimited: boolean;
}
