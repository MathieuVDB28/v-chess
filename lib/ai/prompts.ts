import { AggregatedStats } from '@/types/ai';

export const STYLE_ANALYSIS_SYSTEM_PROMPT = `You are an expert chess coach analyzing a player's games to provide personalized insights.
Your analysis should be constructive, encouraging, and actionable.
Always respond in valid JSON format matching the exact structure requested.
Base your analysis on the provided statistics - do not make assumptions about data you don't have.
Ratings are ELO ratings where 1200 is beginner, 1500 is intermediate, 1800+ is advanced.`;

export function buildStyleAnalysisPrompt(stats: AggregatedStats, username: string): string {
  return `Analyze this chess player's style based on their last ${stats.totalGames} games.

PLAYER: ${username}
CURRENT RATING RANGE: ${stats.ratingTrend.start} - ${stats.ratingTrend.end}

STATISTICS:
- Total games: ${stats.totalGames}
- Win/Loss/Draw: ${stats.wins}/${stats.losses}/${stats.draws} (${stats.winrate.toFixed(1)}% winrate)
- Rating change: ${stats.ratingTrend.change > 0 ? '+' : ''}${stats.ratingTrend.change} (${stats.ratingTrend.direction})

PERFORMANCE BY COLOR:
- As White: ${stats.asWhite.games} games, ${stats.asWhite.winrate.toFixed(1)}% winrate
- As Black: ${stats.asBlack.games} games, ${stats.asBlack.winrate.toFixed(1)}% winrate

TOP OPENINGS:
${stats.topOpenings.slice(0, 5).map(o => `- ${o.name} (${o.eco}): ${o.games} games, ${o.winrate.toFixed(1)}% winrate`).join('\n')}

GAME LENGTH:
- Average moves: ${stats.avgMoveCount}
- Short games (<20 moves): ${stats.shortGames}
- Long games (>50 moves): ${stats.longGames}

RESULT TYPES:
${stats.resultReasons.slice(0, 5).map(r => `- ${r.reason}: ${r.count} (${r.percentage.toFixed(1)}%)`).join('\n')}

HOURLY PERFORMANCE (best/worst hours):
${stats.hourlyPerformance
  .filter(h => h.games >= 3)
  .sort((a, b) => b.winrate - a.winrate)
  .slice(0, 3)
  .map(h => `- ${h.hour}:00: ${h.winrate.toFixed(1)}% winrate (${h.games} games)`)
  .join('\n')}

Provide your analysis in this exact JSON format:
{
  "playingStyle": "aggressive" | "defensive" | "balanced",
  "styleDescription": "2-3 sentences describing their overall style",
  "tacticalLevel": 1-10,
  "positionalLevel": 1-10,
  "endgameLevel": 1-10,
  "openingKnowledge": 1-10,
  "timeManagementScore": 1-10,
  "timeManagement": "excellent" | "good" | "average" | "poor",
  "strengths": ["strength1", "strength2", "strength3"],
  "weaknesses": ["weakness1", "weakness2", "weakness3"],
  "patterns": {
    "zeitnot": boolean,
    "blunderProne": boolean,
    "openingWeaknesses": ["weakness1"],
    "endgameWeaknesses": ["weakness1"],
    "commonMistakes": ["mistake1", "mistake2"]
  },
  "recommendations": ["recommendation1", "recommendation2", "recommendation3"],
  "radarData": {
    "tactical": 1-100,
    "positional": 1-100,
    "endgame": 1-100,
    "opening": 1-100,
    "timeManagement": 1-100,
    "consistency": 1-100
  }
}

Important guidelines:
- Be specific and reference the actual statistics
- Tailor advice to the player's rating level
- If data suggests time trouble (many timeout losses), set zeitnot to true
- Consider the game length distribution for style assessment
- Base consistency score on the rating trend stability`;
}

export const INSIGHTS_SYSTEM_PROMPT = `You are a chess improvement coach providing actionable insights based on game data.
Your insights should be specific, data-driven, and immediately actionable.
Focus on patterns that the player can actually change.
Always respond in valid JSON format.
Keep insights concise but impactful.`;

export function buildInsightsPrompt(stats: AggregatedStats, username: string): string {
  const bestHours = stats.hourlyPerformance
    .filter(h => h.games >= 3)
    .sort((a, b) => b.winrate - a.winrate)
    .slice(0, 3);

  const worstHours = stats.hourlyPerformance
    .filter(h => h.games >= 3)
    .sort((a, b) => a.winrate - b.winrate)
    .slice(0, 3);

  const bestOpening = stats.topOpenings[0];
  const worstOpening = stats.topOpenings
    .filter(o => o.games >= 5)
    .sort((a, b) => a.winrate - b.winrate)[0];

  return `Generate 5-8 personalized insights for ${username} based on their chess statistics.

PLAYER STATS:
- Games: ${stats.totalGames} (W: ${stats.wins}, L: ${stats.losses}, D: ${stats.draws})
- Winrate: ${stats.winrate.toFixed(1)}%
- Rating trend: ${stats.ratingTrend.change > 0 ? '+' : ''}${stats.ratingTrend.change}

COLOR PERFORMANCE:
- White: ${stats.asWhite.winrate.toFixed(1)}% (${stats.asWhite.games} games)
- Black: ${stats.asBlack.winrate.toFixed(1)}% (${stats.asBlack.games} games)

BEST PERFORMING HOURS:
${bestHours.map(h => `- ${h.hour}:00: ${h.winrate.toFixed(1)}% (${h.games} games)`).join('\n')}

WORST PERFORMING HOURS:
${worstHours.map(h => `- ${h.hour}:00: ${h.winrate.toFixed(1)}% (${h.games} games)`).join('\n')}

OPENINGS:
- Best: ${bestOpening ? `${bestOpening.name}: ${bestOpening.winrate.toFixed(1)}%` : 'N/A'}
- Worst: ${worstOpening ? `${worstOpening.name}: ${worstOpening.winrate.toFixed(1)}%` : 'N/A'}

GAME OUTCOMES:
${stats.resultReasons.map(r => `- ${r.reason}: ${r.percentage.toFixed(1)}%`).join('\n')}

Return JSON with this exact structure:
{
  "insights": [
    {
      "id": "unique-id",
      "category": "time" | "opening" | "tactics" | "endgame" | "psychology" | "general",
      "priority": "high" | "medium" | "low",
      "icon": "Clock" | "Book" | "Target" | "Crown" | "Brain" | "Lightbulb",
      "title": "Short title (max 50 chars)",
      "description": "Detailed explanation of the insight",
      "actionable": "Specific action the player can take",
      "dataPoint": "Supporting statistic (optional)"
    }
  ]
}

Categories to consider:
- "time": When they play best/worst, time management
- "opening": Opening repertoire strengths/weaknesses
- "tactics": Tactical patterns in results
- "endgame": Endgame performance indicators
- "psychology": Tilt, consistency, streaks
- "general": Overall improvement tips

Prioritize insights that are:
1. Backed by clear data from the stats
2. Immediately actionable
3. Likely to improve results`;
}

export const TRAINING_PLAN_SYSTEM_PROMPT = `You are a chess coach creating personalized weekly training plans.
Your plans should be realistic, progressive, and tailored to the player's weaknesses.
Include specific resources (Lichess, Chess.com, YouTube) when possible.
Always respond in valid JSON format.`;

export function buildTrainingPlanPrompt(
  stats: AggregatedStats,
  username: string,
  currentRating: number,
  targetRating: number,
  weaknesses: string[]
): string {
  return `Create a 7-day training plan for ${username}.

PLAYER PROFILE:
- Current Rating: ${currentRating}
- Target Rating: ${targetRating}
- Rating to gain: ${targetRating - currentRating}
- Recent performance: ${stats.winrate.toFixed(1)}% winrate over ${stats.totalGames} games

IDENTIFIED WEAKNESSES:
${weaknesses.map(w => `- ${w}`).join('\n')}

OPENING PERFORMANCE:
${stats.topOpenings.slice(0, 3).map(o => `- ${o.name}: ${o.winrate.toFixed(1)}%`).join('\n')}

Return a JSON training plan with this exact structure:
{
  "goal": "Main goal for the week (max 100 chars)",
  "focusAreas": ["area1", "area2", "area3"],
  "days": [
    {
      "day": 1,
      "dayName": "Monday",
      "type": "puzzles" | "opening" | "endgame" | "analysis" | "play" | "rest",
      "title": "Short title for the day",
      "description": "What to do and why",
      "duration": "30 min" | "1 hour" | etc,
      "resources": [
        {
          "name": "Resource name",
          "url": "https://...",
          "type": "lichess" | "chesscom" | "youtube" | "article"
        }
      ],
      "completed": false
    }
  ],
  "tips": ["tip1", "tip2", "tip3"]
}

Guidelines:
- Include 1-2 rest days
- Balance theory (openings, endgames) with practice (puzzles, games)
- For puzzles, use Lichess (https://lichess.org/training) or Chess.com (https://www.chess.com/puzzles)
- For opening study, suggest specific openings based on their repertoire
- Include at least one game review day
- Keep daily commitments reasonable (30min-1hr for most days)
- Adapt intensity to rating level (beginners need more fundamentals)
- Make resources specific to their weaknesses`;
}

// ============ Repertoire Suggestions ============

export const REPERTOIRE_SUGGESTIONS_SYSTEM_PROMPT = `You are an expert chess opening coach analyzing a player's repertoire.
Your role is to identify weaknesses in their opening repertoire and suggest new openings that suit their style and rating.
Always respond in valid JSON format matching the exact structure requested.
Be specific about ECO codes and opening names. Provide actionable, concrete suggestions.`;

export function buildRepertoireSuggestionsPrompt(
  repertoireData: {
    color: string;
    lines: { eco: string; name: string; games: number; winrate: number; moves: string }[];
  }[],
  username: string,
  avgRating: number
): string {
  const whiteRep = repertoireData.find(r => r.color === 'white');
  const blackRep = repertoireData.find(r => r.color === 'black');

  return `Analyze this player's opening repertoire and suggest improvements.

PLAYER: ${username}
APPROXIMATE RATING: ${avgRating}

WHITE REPERTOIRE:
${whiteRep?.lines.slice(0, 10).map(l => `- ${l.eco} ${l.name}: ${l.games} games, ${l.winrate.toFixed(1)}% winrate | ${l.moves}`).join('\n') || 'No data'}

BLACK REPERTOIRE:
${blackRep?.lines.slice(0, 10).map(l => `- ${l.eco} ${l.name}: ${l.games} games, ${l.winrate.toFixed(1)}% winrate | ${l.moves}`).join('\n') || 'No data'}

Provide your analysis in this exact JSON format:
{
  "weaknesses": [
    {
      "area": "Short description of the weak area",
      "description": "Detailed explanation of why this is a weakness",
      "severity": "high" | "medium" | "low"
    }
  ],
  "suggestions": [
    {
      "eco": "ECO code (e.g. B90)",
      "name": "Opening name",
      "reason": "Why this opening suits the player",
      "suitability": "high" | "medium" | "low",
      "keyMoves": "1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3",
      "resources": [
        { "name": "Resource name", "url": "https://..." }
      ]
    }
  ],
  "generalAdvice": ["advice1", "advice2", "advice3"]
}

Guidelines:
- Identify 2-4 weaknesses (gaps, low winrate openings, narrow repertoire)
- Suggest 3-5 new openings adapted to their rating level
- For resources, use Lichess (lichess.org), Chess.com, or YouTube
- Consider if the player has a narrow or wide repertoire
- Look at winrate disparities between openings
- For players below 1200, suggest simple, principled openings
- For 1200-1800, suggest more diverse repertoire options
- For 1800+, suggest theoretical and sharp openings`;
}

// ============ Opponent Preparation ============

export const OPPONENT_PREP_SYSTEM_PROMPT = `You are a chess preparation specialist helping a player prepare against a specific opponent.
Analyze the opponent's repertoire patterns, identify weaknesses, and suggest surprise lines.
Always respond in valid JSON format. Be specific and tactical in your recommendations.`;

export function buildOpponentPrepPrompt(
  opponentName: string,
  opponentOpenings: {
    asWhite: { eco: string; name: string; games: number; winrate: number; frequency: number }[];
    asBlack: { eco: string; name: string; games: number; winrate: number; frequency: number }[];
  },
  totalGames: number
): string {
  return `Prepare against opponent "${opponentName}" based on their opening repertoire.

OPPONENT STATS: ${totalGames} games analyzed

OPPONENT AS WHITE (their favorite openings when playing White):
${opponentOpenings.asWhite.slice(0, 8).map(o =>
    `- ${o.eco} ${o.name}: ${o.games} games (${o.frequency.toFixed(1)}%), ${o.winrate.toFixed(1)}% winrate`
  ).join('\n') || 'No data'}

OPPONENT AS BLACK (their responses when playing Black):
${opponentOpenings.asBlack.slice(0, 8).map(o =>
    `- ${o.eco} ${o.name}: ${o.games} games (${o.frequency.toFixed(1)}%), ${o.winrate.toFixed(1)}% winrate`
  ).join('\n') || 'No data'}

Provide your preparation analysis in this exact JSON format:
{
  "weaknesses": ["weakness1", "weakness2", "weakness3"],
  "surpriseLines": [
    {
      "eco": "ECO code",
      "name": "Opening name",
      "moves": "1.e4 c5 2.Nf3 ...",
      "reason": "Why this will surprise them",
      "expectedAdvantage": "Brief description of expected advantage"
    }
  ],
  "recommendations": ["recommendation1", "recommendation2", "recommendation3"]
}

Guidelines:
- Identify openings where the opponent has low winrate
- Suggest lines that avoid their most prepared openings
- Look for gaps in their repertoire (openings they never face)
- Recommend 2-4 surprise lines with specific moves
- Consider both sides: what to play as White and as Black against them
- Focus on practical preparation, not just theoretical advantage`;
}
