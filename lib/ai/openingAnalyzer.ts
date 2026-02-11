import { OpeningTreeNode, OpeningNodeStats, OpeningLineData } from '@/types/openings';
import { GameForAnalysis } from '@/types/ai';
import { fetchLastGames, transformGames, extractOpening } from './gameAnalyzer';

/**
 * Parse PGN move text section into an array of SAN moves.
 * Handles standard PGN format: "1.e4 e5 2.Nf3 Nc6 ..." and also "1. e4 e5 2. Nf3 Nc6 ..."
 */
export function parsePgnMoves(pgn: string): string[] {
  // Extract the moves section (after the header block)
  const movesMatch = pgn.match(/\n\n([\s\S]+)$/);
  if (!movesMatch) return [];

  const movesText = movesMatch[1];

  // Remove result at the end
  const cleaned = movesText
    .replace(/\{[^}]*\}/g, '') // Remove comments
    .replace(/\([^)]*\)/g, '') // Remove variations
    .replace(/\d+\.{3}/g, '') // Remove "1..." (black move numbers)
    .replace(/\d+\.\s*/g, '') // Remove move numbers like "1. " or "1."
    .replace(/(1-0|0-1|1\/2-1\/2|\*)\s*$/, '') // Remove game result
    .trim();

  // Split on whitespace and filter empty strings
  return cleaned.split(/\s+/).filter(m => m.length > 0 && !m.match(/^[\d.]+$/));
}

/**
 * Build an opening tree from a list of games for a specific color.
 * Only considers moves from the opening phase (up to maxDepth half-moves).
 */
export function buildOpeningTree(
  games: GameForAnalysis[],
  color: 'white' | 'black',
  maxDepth: number = 20
): OpeningTreeNode {
  const root: OpeningTreeNode = {
    move: 'root',
    eco: '',
    name: 'Repertoire',
    stats: { games: 0, wins: 0, losses: 0, draws: 0, winrate: 0, avgOpponentRating: 0 },
    children: [],
    depth: 0,
  };

  const colorGames = games.filter(g => g.playerColor === color);
  root.stats.games = colorGames.length;
  root.stats.wins = colorGames.filter(g => g.result === 'win').length;
  root.stats.losses = colorGames.filter(g => g.result === 'loss').length;
  root.stats.draws = colorGames.filter(g => g.result === 'draw').length;
  root.stats.winrate = root.stats.games > 0
    ? (root.stats.wins / root.stats.games) * 100
    : 0;
  const totalOppRating = colorGames.reduce((sum, g) => sum + g.opponentRating, 0);
  root.stats.avgOpponentRating = colorGames.length > 0
    ? Math.round(totalOppRating / colorGames.length)
    : 0;

  for (const game of colorGames) {
    const moves = parsePgnMoves(game.pgn);
    if (moves.length === 0) continue;

    let currentNode = root;

    // For white, we care about moves at index 0, 2, 4... (our moves)
    // For black, we care about moves at index 1, 3, 5... (our moves)
    // But we include ALL moves to build the tree context
    const depthLimit = Math.min(moves.length, maxDepth);

    for (let i = 0; i < depthLimit; i++) {
      const move = moves[i];
      const depth = i + 1;

      let child = currentNode.children.find(c => c.move === move);

      if (!child) {
        child = {
          move,
          eco: game.eco,
          name: game.opening,
          stats: { games: 0, wins: 0, losses: 0, draws: 0, winrate: 0, avgOpponentRating: 0 },
          children: [],
          depth,
        };
        currentNode.children.push(child);
      }

      child.stats.games++;
      if (game.result === 'win') child.stats.wins++;
      else if (game.result === 'loss') child.stats.losses++;
      else child.stats.draws++;
      child.stats.winrate = child.stats.games > 0
        ? (child.stats.wins / child.stats.games) * 100
        : 0;
      // Running average of opponent rating
      child.stats.avgOpponentRating = Math.round(
        ((child.stats.avgOpponentRating * (child.stats.games - 1)) + game.opponentRating) / child.stats.games
      );

      // Update ECO/name to the most common one
      if (!child.eco && game.eco) child.eco = game.eco;
      if (child.name === 'Repertoire' && game.opening) child.name = game.opening;

      currentNode = child;
    }
  }

  // Sort children by games played (descending) at each level
  sortTree(root);

  return root;
}

function sortTree(node: OpeningTreeNode): void {
  node.children.sort((a, b) => b.stats.games - a.stats.games);
  for (const child of node.children) {
    sortTree(child);
  }
}

/**
 * Extract individual opening lines from the tree.
 * A "line" is a path from root to a leaf or a node with minGames threshold.
 */
export function extractLines(
  tree: OpeningTreeNode,
  color: 'white' | 'black',
  minGames: number = 3
): Omit<OpeningLineData, 'id' | 'flashcard'>[] {
  const lines: Omit<OpeningLineData, 'id' | 'flashcard'>[] = [];

  function traverse(node: OpeningTreeNode, movePath: string[]) {
    // Skip root
    if (node.move !== 'root') {
      movePath = [...movePath, node.move];
    }

    // Extract line if this is a leaf or has significant branching
    const isLeaf = node.children.length === 0;
    const hasEnoughGames = node.stats.games >= minGames;
    const isSignificantBranch = node.children.length > 1 && node.depth >= 2;

    if (isLeaf && hasEnoughGames && movePath.length >= 2) {
      lines.push({
        eco: node.eco || '',
        name: node.name || 'Unknown',
        color,
        moves: formatMoveSequence(movePath),
        depth: movePath.length,
        stats: { ...node.stats },
        isMainLine: false,
      });
    } else if (isSignificantBranch && hasEnoughGames && movePath.length >= 2) {
      // Also record branching points as lines
      lines.push({
        eco: node.eco || '',
        name: node.name || 'Unknown',
        color,
        moves: formatMoveSequence(movePath),
        depth: movePath.length,
        stats: { ...node.stats },
        isMainLine: false,
      });
    }

    for (const child of node.children) {
      traverse(child, movePath);
    }
  }

  traverse(tree, []);

  // Mark the most played line per ECO as main line
  const ecoGroups = new Map<string, typeof lines[number][]>();
  for (const line of lines) {
    const key = line.eco || line.name;
    if (!ecoGroups.has(key)) ecoGroups.set(key, []);
    ecoGroups.get(key)!.push(line);
  }
  for (const group of ecoGroups.values()) {
    const sorted = group.sort((a, b) => b.stats.games - a.stats.games);
    if (sorted.length > 0) sorted[0].isMainLine = true;
  }

  return lines.sort((a, b) => b.stats.games - a.stats.games);
}

/**
 * Format an array of SAN moves into standard notation: "1.e4 e5 2.Nf3 Nc6 ..."
 */
function formatMoveSequence(moves: string[]): string {
  let result = '';
  for (let i = 0; i < moves.length; i++) {
    if (i % 2 === 0) {
      result += `${Math.floor(i / 2) + 1}.${moves[i]} `;
    } else {
      result += `${moves[i]} `;
    }
  }
  return result.trim();
}

/**
 * Build full repertoire for a player: fetches games, builds trees for both colors, extracts lines.
 */
export async function buildRepertoire(
  username: string,
  gameCount: number = 200
): Promise<{
  white: { tree: OpeningTreeNode; lines: Omit<OpeningLineData, 'id' | 'flashcard'>[] };
  black: { tree: OpeningTreeNode; lines: Omit<OpeningLineData, 'id' | 'flashcard'>[] };
  gamesAnalyzed: number;
  dateRange: { from: string; to: string };
}> {
  const rawGames = await fetchLastGames(username, gameCount);
  const games = transformGames(rawGames, username);

  if (games.length < 5) {
    throw new Error('Pas assez de parties pour construire un répertoire (minimum 5)');
  }

  const whiteTree = buildOpeningTree(games, 'white');
  const blackTree = buildOpeningTree(games, 'black');

  const whiteLines = extractLines(whiteTree, 'white');
  const blackLines = extractLines(blackTree, 'black');

  const sortedGames = [...games].sort((a, b) => a.endTime - b.endTime);
  const dateRange = {
    from: new Date(sortedGames[0].endTime * 1000).toISOString(),
    to: new Date(sortedGames[sortedGames.length - 1].endTime * 1000).toISOString(),
  };

  return {
    white: { tree: whiteTree, lines: whiteLines },
    black: { tree: blackTree, lines: blackLines },
    gamesAnalyzed: games.length,
    dateRange,
  };
}

/**
 * Analyze an opponent's opening repertoire from their games.
 */
export async function analyzeOpponentOpenings(
  opponentUsername: string,
  gameCount: number = 100
): Promise<{
  asWhite: { eco: string; name: string; games: number; winrate: number; frequency: number; moves: string }[];
  asBlack: { eco: string; name: string; games: number; winrate: number; frequency: number; moves: string }[];
  totalGames: number;
}> {
  const rawGames = await fetchLastGames(opponentUsername, gameCount);
  const games = transformGames(rawGames, opponentUsername);

  const whiteGames = games.filter(g => g.playerColor === 'white');
  const blackGames = games.filter(g => g.playerColor === 'black');

  function aggregateOpenings(gamesList: GameForAnalysis[]) {
    const map = new Map<string, { eco: string; name: string; games: number; wins: number; moves: string[] }>();

    for (const game of gamesList) {
      const key = game.eco || game.opening;
      if (!map.has(key)) {
        map.set(key, { eco: game.eco, name: game.opening, games: 0, wins: 0, moves: [] });
      }
      const entry = map.get(key)!;
      entry.games++;
      if (game.result === 'win') entry.wins++;
      // Keep first few moves for reference
      const moves = parsePgnMoves(game.pgn).slice(0, 10);
      if (entry.moves.length === 0 && moves.length > 0) {
        entry.moves = moves;
      }
    }

    const total = gamesList.length;
    return Array.from(map.values())
      .map(e => ({
        eco: e.eco,
        name: e.name,
        games: e.games,
        winrate: e.games > 0 ? (e.wins / e.games) * 100 : 0,
        frequency: total > 0 ? (e.games / total) * 100 : 0,
        moves: formatMoveSequence(e.moves),
      }))
      .sort((a, b) => b.games - a.games);
  }

  return {
    asWhite: aggregateOpenings(whiteGames),
    asBlack: aggregateOpenings(blackGames),
    totalGames: games.length,
  };
}
