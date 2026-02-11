import type { RatingPoint, HourlyWinrateData } from '@/types/stats';
import dayjs from 'dayjs';

const LOSS_RESULTS = ['checkmated', 'timeout', 'resigned'];
const DRAW_RESULTS = ['agreed', 'stalemate', 'repetition', 'insufficient'];

export function computeHourlyWinrate(data: RatingPoint[]): HourlyWinrateData[] {
  const hours: Record<number, { games: number; wins: number; losses: number; draws: number }> = {};

  for (let h = 0; h < 24; h++) {
    hours[h] = { games: 0, wins: 0, losses: 0, draws: 0 };
  }

  for (const point of data) {
    const hour = dayjs(point.date).hour();
    hours[hour].games++;
    if (point.result === 'win') {
      hours[hour].wins++;
    } else if (LOSS_RESULTS.includes(point.result)) {
      hours[hour].losses++;
    } else if (DRAW_RESULTS.includes(point.result)) {
      hours[hour].draws++;
    }
  }

  return Array.from({ length: 24 }, (_, h) => ({
    hour: h,
    label: `${h}h`,
    games: hours[h].games,
    wins: hours[h].wins,
    losses: hours[h].losses,
    draws: hours[h].draws,
    winRate: hours[h].games > 0
      ? Math.round((hours[h].wins / hours[h].games) * 1000) / 10
      : 0,
  }));
}
