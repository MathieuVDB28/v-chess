import type { RatingPoint, TiltData, TiltEpisode } from '@/types/stats';

const LOSS_RESULTS = ['checkmated', 'timeout', 'resigned'];
const TILT_GAP_MS = 30 * 60 * 1000; // 30 minutes
const MIN_LOSSES_FOR_TILT = 3;

export function detectTilt(data: RatingPoint[]): TiltData {
  if (data.length === 0) {
    return { episodes: [], tiltScore: 0, avgLossesPerTilt: 0 };
  }

  const episodes: TiltEpisode[] = [];
  let currentLosses: RatingPoint[] = [];

  for (let i = 0; i < data.length; i++) {
    const point = data[i];
    const isLoss = LOSS_RESULTS.includes(point.result);

    if (isLoss) {
      if (
        currentLosses.length > 0 &&
        point.date - currentLosses[currentLosses.length - 1].date > TILT_GAP_MS
      ) {
        // Gap too large, flush current streak
        if (currentLosses.length >= MIN_LOSSES_FOR_TILT) {
          episodes.push(buildEpisode(currentLosses));
        }
        currentLosses = [];
      }
      currentLosses.push(point);
    } else {
      // Non-loss breaks the streak
      if (currentLosses.length >= MIN_LOSSES_FOR_TILT) {
        episodes.push(buildEpisode(currentLosses));
      }
      currentLosses = [];
    }
  }

  // Flush remaining
  if (currentLosses.length >= MIN_LOSSES_FOR_TILT) {
    episodes.push(buildEpisode(currentLosses));
  }

  // Compute tilt score (0-100)
  const totalGames = data.length;
  const totalTiltGames = episodes.reduce((sum, ep) => sum + ep.lossCount, 0);
  const tiltFrequency = totalGames > 0 ? totalTiltGames / totalGames : 0;
  const avgEpisodeSeverity =
    episodes.length > 0
      ? episodes.reduce((sum, ep) => sum + ep.lossCount, 0) / episodes.length
      : 0;

  // Score: frequency * severity, normalized to 0-100
  const rawScore = tiltFrequency * 100 + avgEpisodeSeverity * 5;
  const tiltScore = Math.min(100, Math.round(rawScore));

  const avgLossesPerTilt =
    episodes.length > 0
      ? Math.round(
          (episodes.reduce((sum, ep) => sum + ep.lossCount, 0) / episodes.length) * 10
        ) / 10
      : 0;

  return { episodes, tiltScore, avgLossesPerTilt };
}

function buildEpisode(losses: RatingPoint[]): TiltEpisode {
  const startRating = losses[0].rating;
  const endRating = losses[losses.length - 1].rating;

  return {
    startDate: losses[0].date,
    endDate: losses[losses.length - 1].date,
    lossCount: losses.length,
    ratingLost: Math.abs(startRating - endRating),
    durationMinutes: Math.round(
      (losses[losses.length - 1].date - losses[0].date) / (1000 * 60)
    ),
  };
}
