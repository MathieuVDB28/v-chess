import type { RatingPoint, ConsistencyPoint } from '@/types/stats';

export function computeConsistency(
  data: RatingPoint[],
  window: number = 20
): ConsistencyPoint[] {
  if (data.length < window) return [];

  const result: ConsistencyPoint[] = [];

  for (let i = window; i < data.length; i++) {
    const windowData = data.slice(i - window, i);

    // Compute rating changes in window
    const changes: number[] = [];
    for (let j = 1; j < windowData.length; j++) {
      changes.push(windowData[j].rating - windowData[j - 1].rating);
    }

    // Rolling average of changes
    const avgChange = changes.reduce((sum, c) => sum + c, 0) / changes.length;

    // Rolling standard deviation
    const variance =
      changes.reduce((sum, c) => sum + Math.pow(c - avgChange, 2), 0) / changes.length;
    const stdDev = Math.sqrt(variance);

    result.push({
      index: i,
      date: data[i].date,
      rating: data[i].rating,
      rollingStdDev: Math.round(stdDev * 100) / 100,
      rollingAvgChange: Math.round(avgChange * 100) / 100,
    });
  }

  return result;
}
