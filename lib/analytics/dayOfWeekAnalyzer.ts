import type { RatingPoint, DayOfWeekData } from '@/types/stats';
import dayjs from 'dayjs';

const DAY_NAMES = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];

export function computeDayOfWeek(data: RatingPoint[]): DayOfWeekData[] {
  const days: Record<number, { games: number; wins: number; ratingChanges: number[] }> = {};

  for (let i = 0; i < 7; i++) {
    days[i] = { games: 0, wins: 0, ratingChanges: [] };
  }

  for (let i = 0; i < data.length; i++) {
    const dayOfWeek = dayjs(data[i].date).day();
    days[dayOfWeek].games++;
    if (data[i].result === 'win') {
      days[dayOfWeek].wins++;
    }
    if (i > 0 && data[i].timeClass === data[i - 1].timeClass) {
      days[dayOfWeek].ratingChanges.push(data[i].rating - data[i - 1].rating);
    }
  }

  // Return Monday-Sunday order (1,2,3,4,5,6,0)
  const order = [1, 2, 3, 4, 5, 6, 0];

  return order.map(dayIndex => {
    const d = days[dayIndex];
    const avgChange =
      d.ratingChanges.length > 0
        ? Math.round(
            (d.ratingChanges.reduce((sum, c) => sum + c, 0) / d.ratingChanges.length) * 10
          ) / 10
        : 0;

    return {
      dayIndex,
      dayName: DAY_NAMES[dayIndex],
      games: d.games,
      wins: d.wins,
      winRate: d.games > 0 ? Math.round((d.wins / d.games) * 1000) / 10 : 0,
      avgRatingChange: avgChange,
    };
  });
}
