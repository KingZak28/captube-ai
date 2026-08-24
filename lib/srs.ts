export type Rating = 1 | 2 | 3 | 4;

export interface SrsResult {
  ease: number;
  intervalDays: number;
  dueDate: Date;
}

export const DEFAULT_EASE = 2.5;
export const DEFAULT_INTERVAL_DAYS = 0;

/**
 * SM-2 style interval update.
 * Reconstructed because the qalam web repo is not hosted yet.
 * rating: 1 = Again, 2 = Hard, 3 = Good, 4 = Easy
 */
export function calculateNextReview(
  ease: number,
  intervalDays: number,
  rating: number
): SrsResult {
  let newEase = ease || DEFAULT_EASE;
  let newInterval = intervalDays || 0;

  if (rating <= 1) {
    newEase = Math.max(1.3, newEase - 0.2);
    newInterval = 1;
  } else if (rating === 2) {
    newEase = Math.max(1.3, newEase - 0.15);
    newInterval = Math.max(1, Math.round(Math.max(newInterval, 1) * 1.2));
  } else if (rating === 3) {
    newInterval = newInterval === 0 ? 1 : Math.round(newInterval * newEase);
  } else {
    newEase = newEase + 0.15;
    newInterval = newInterval === 0 ? 4 : Math.round(newInterval * newEase * 1.3);
  }

  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + newInterval);

  return { ease: newEase, intervalDays: newInterval, dueDate };
}
