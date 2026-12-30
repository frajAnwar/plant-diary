export interface Plant {
  id: string;
  name: string;
  place: string;
  everyDays: number;
  lastWatered: number;
  photoUri: string | null;
  notes: string;
  wateringHistory: number[];
}

export const ONE_DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Exact project rule: a plant needs water when
 * Date.now() - lastWatered > everyDays * 24 * 60 * 60 * 1000
 */
export function needsWater(plant: Plant): boolean {
  return Date.now() - plant.lastWatered > plant.everyDays * ONE_DAY_MS;
}

/**
 * Returns remaining hydration percentage (100 right after watering -> 0 when overdue).
 */
export function getHydrationPercent(plant: Plant): number {
  const intervalMs = plant.everyDays * ONE_DAY_MS;
  const elapsedMs = Math.max(0, Date.now() - plant.lastWatered);
  const ratio = 1 - elapsedMs / intervalMs;
  return Math.max(0, Math.min(100, Math.round(ratio * 100)));
}

/**
 * Returns whole days left until the next watering (0 or negative means due now).
 */
export function getDaysRemaining(plant: Plant): number {
  if (needsWater(plant)) {
    return 0;
  }
  const nextTime = plant.lastWatered + plant.everyDays * ONE_DAY_MS;
  return Math.max(1, Math.ceil((nextTime - Date.now()) / ONE_DAY_MS));
}

export function formatShortDate(timestamp: number): string {
  return new Date(timestamp)
    .toLocaleDateString('en-US', { day: '2-digit', month: 'short' })
    .toUpperCase();
}

export function formatFullDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}
