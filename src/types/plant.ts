export interface Plant {
  id: string;
  name: string;
  place: string;
  everyDays: number;
  lastWatered: number;
  photoUri: string | null;
}

export const ONE_DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Returns true when it is time to water the plant.
 */
export function needsWater(plant: Plant): boolean {
  return Date.now() - plant.lastWatered > plant.everyDays * ONE_DAY_MS;
}

export function formatFullDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}
