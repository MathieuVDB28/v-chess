import { Chess } from 'chess.js';
import type { Game, HeatmapData, SquareHeatmapData } from '@/types/stats';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['1', '2', '3', '4', '5', '6', '7', '8'];
const ALL_SQUARES = FILES.flatMap(f => RANKS.map(r => `${f}${r}`));

function emptySquareMap(): Record<string, number> {
  const map: Record<string, number> = {};
  for (const sq of ALL_SQUARES) {
    map[sq] = 0;
  }
  return map;
}

function extractMovesFromPGN(pgn: string): string[] {
  // Remove headers
  const moveText = pgn.replace(/\[.*?\]\s*/g, '').trim();
  // Remove comments and annotations
  const cleaned = moveText
    .replace(/\{[^}]*\}/g, '')
    .replace(/\([^)]*\)/g, '')
    .replace(/\d+\.\.\./g, '')
    .replace(/\d+\./g, '')
    .replace(/1-0|0-1|1\/2-1\/2|\*/g, '')
    .trim();
  return cleaned.split(/\s+/).filter(m => m.length > 0);
}

export function computeHeatmapData(
  games: Game[],
  username: string,
  maxGames: number = 100
): HeatmapData {
  const occupation = emptySquareMap();
  const attacks = emptySquareMap();
  const captures = emptySquareMap();
  let positionCount = 0;

  const sampled = games.slice(-maxGames);

  for (const game of sampled) {
    if (!game.pgn) continue;

    const isWhite = game.white.username.toLowerCase() === username.toLowerCase();
    const playerColor = isWhite ? 'w' : 'b';

    try {
      const chess = new Chess();
      const moves = extractMovesFromPGN(game.pgn);

      for (const moveStr of moves) {
        try {
          const move = chess.move(moveStr);
          if (!move) break;

          // Track occupation: count pieces on each square
          const board = chess.board();
          for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
              const piece = board[row][col];
              if (piece && piece.color === playerColor) {
                const sq = `${FILES[col]}${RANKS[7 - row]}`;
                occupation[sq]++;
              }
            }
          }
          positionCount++;

          // Track captures
          if (move.captured && move.color === playerColor) {
            captures[move.to]++;
          }

          // Track attacked squares
          if (move.color === playerColor) {
            for (const sq of ALL_SQUARES) {
              if (chess.isAttacked(sq as any, playerColor as any)) {
                attacks[sq]++;
              }
            }
          }
        } catch {
          break;
        }
      }
    } catch {
      continue;
    }
  }

  return {
    occupation: normalizeHeatmap(mapToArray(occupation)),
    attacks: normalizeHeatmap(mapToArray(attacks)),
    captures: normalizeHeatmap(mapToArray(captures)),
  };
}

function mapToArray(map: Record<string, number>): SquareHeatmapData[] {
  return Object.entries(map).map(([square, value]) => ({ square, value }));
}

export function normalizeHeatmap(data: SquareHeatmapData[]): SquareHeatmapData[] {
  const max = Math.max(...data.map(d => d.value), 1);
  return data.map(d => ({
    square: d.square,
    value: d.value / max,
  }));
}
