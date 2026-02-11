import { FlashcardGrade, MasteryLevel, SM2Result } from '@/types/openings';

/**
 * SM-2 Spaced Repetition Algorithm
 * Based on SuperMemo SM-2 by Piotr Woźniak
 *
 * Grade scale:
 * 0 - complete blackout
 * 1 - incorrect, but remembered upon seeing answer
 * 2 - incorrect, but answer seemed easy to recall
 * 3 - correct with serious difficulty
 * 4 - correct with some hesitation
 * 5 - perfect response
 */
export function calculateSM2(
  grade: FlashcardGrade,
  currentEF: number,
  currentInterval: number,
  currentRepetitions: number
): SM2Result {
  // Calculate new easiness factor
  let newEF = currentEF + (0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02));

  // EF minimum is 1.3
  if (newEF < 1.3) newEF = 1.3;

  let newInterval: number;
  let newRepetitions: number;

  if (grade < 3) {
    // Failed: reset
    newInterval = 1;
    newRepetitions = 0;
  } else {
    // Passed
    newRepetitions = currentRepetitions + 1;

    if (newRepetitions === 1) {
      newInterval = 1;
    } else if (newRepetitions === 2) {
      newInterval = 6;
    } else {
      newInterval = Math.round(currentInterval * newEF);
    }
  }

  return {
    easinessFactor: Math.round(newEF * 100) / 100,
    interval: newInterval,
    repetitions: newRepetitions,
  };
}

/**
 * Determine mastery level based on SM-2 parameters
 */
export function getMasteryLevel(
  repetitions: number,
  easinessFactor: number,
  interval: number
): MasteryLevel {
  if (repetitions === 0 && interval <= 1) return 'new';
  if (repetitions < 3) return 'learning';
  if (interval >= 21 && easinessFactor >= 2.0) return 'mastered';
  return 'reviewing';
}
