// ============ Existing types (extracted from stats/page.tsx) ============

export interface Game {
  platform?: 'chesscom' | 'lichess';
  end_time: number;
  white: {
    username: string;
    rating: number;
    result: string;
  };
  black: {
    username: string;
    rating: number;
    result: string;
  };
  time_class: string;
  url: string;
  rules: string;
  pgn?: string;
  eco?: string;
}

export interface OpeningStats {
  name: string;
  count: number;
  wins: number;
  losses: number;
  draws: number;
  winRate: number;
}

export interface RatingPoint {
  date: number;
  rating: number;
  timeClass: string;
  result: string;
  isWhite: boolean;
}

export interface Stats {
  currentRating: number;
  bestRating: number;
  progression: number;
  totalGames: number;
  wins: number;
  losses: number;
  draws: number;
  winRate: number;
  longestWinStreak: number;
  longestLossStreak: number;
  bestDay: { date: string; change: number };
  worstDay: { date: string; change: number };
  whiteWinRate: number;
  blackWinRate: number;
  whiteGames: number;
  blackGames: number;
}

export interface Milestone {
  rating: number;
  date: number;
  label: string;
}

export type TimeFilter = '7d' | '1m' | '3m' | '6m' | '1y' | 'all';
export type GameMode = 'bullet' | 'blitz' | 'rapid' | 'classical' | 'daily';

// ============ New types for advanced analytics ============

// Heatmap types
export type HeatmapView = 'occupation' | 'attacks' | 'captures';

export interface SquareHeatmapData {
  square: string;
  value: number;
}

export interface HeatmapData {
  occupation: SquareHeatmapData[];
  attacks: SquareHeatmapData[];
  captures: SquareHeatmapData[];
}

// Consistency types
export interface ConsistencyPoint {
  index: number;
  date: number;
  rating: number;
  rollingStdDev: number;
  rollingAvgChange: number;
}

// Tilt detection types
export interface TiltEpisode {
  startDate: number;
  endDate: number;
  lossCount: number;
  ratingLost: number;
  durationMinutes: number;
}

export interface TiltData {
  episodes: TiltEpisode[];
  tiltScore: number; // 0-100
  avgLossesPerTilt: number;
}

// Hourly winrate types
export interface HourlyWinrateData {
  hour: number;
  label: string;
  games: number;
  wins: number;
  losses: number;
  draws: number;
  winRate: number;
}

// Day of week types
export interface DayOfWeekData {
  dayIndex: number;
  dayName: string;
  games: number;
  wins: number;
  winRate: number;
  avgRatingChange: number;
}

// Session analysis types
export interface GameSession {
  games: RatingPoint[];
  startTime: number;
  endTime: number;
  ratingChange: number;
}

export interface SessionImpactData {
  gameNumber: number;
  avgRatingChange: number;
  sampleSize: number;
  winRate: number;
}

// Monthly report types
export interface MonthlyReportData {
  month: number;
  year: number;
  ratingSummary: {
    mode: string;
    startRating: number;
    endRating: number;
    change: number;
    bestRating: number;
    worstRating: number;
  }[];
  gamesBreakdown: {
    mode: string;
    total: number;
    wins: number;
    losses: number;
    draws: number;
    winRate: number;
  }[];
  topVictories: {
    opponentRating: number;
    opponentName: string;
    mode: string;
    date: number;
  }[];
  topDefeats: {
    opponentRating: number;
    opponentName: string;
    mode: string;
    date: number;
  }[];
  totalGames: number;
  overallWinRate: number;
}

export interface AIReportInsights {
  summary: string;
  strengths: string[];
  areasToImprove: string[];
  suggestedGoals: string[];
}
