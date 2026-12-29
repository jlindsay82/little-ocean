import type { SpeciesId } from './species';
export type Mood = 'explore' | 'rest' | 'curious' | 'happy';
export const personalities: Record<
  SpeciesId,
  { rest: number; curious: number; happy: number; activity: string }
> = {
  finn: { rest: 0.15, curious: 0.35, happy: 0.25, activity: 'Exploring the reef' },
  bubbles: { rest: 0.35, curious: 0.3, happy: 0.2, activity: 'Wandering along the floor' },
  nola: { rest: 0.35, curious: 0.3, happy: 0.2, activity: 'Swimming with Bubblegum' },
  shelly: { rest: 0.45, curious: 0.15, happy: 0.15, activity: 'Taking a gentle swim' },
  inky: { rest: 0.15, curious: 0.45, happy: 0.2, activity: 'Looking for treasures' },
  jelly: { rest: 0.4, curious: 0.15, happy: 0.15, activity: 'Floating peacefully' },
  sunny: { rest: 0.15, curious: 0.25, happy: 0.4, activity: 'Dancing in the water' },
  cherry: { rest: 0.1, curious: 0.45, happy: 0.25, activity: 'Searching for little snacks' },
  eli: { rest: 0.12, curious: 0.38, happy: 0.35, activity: 'Gliding through the water' },
};
export function chooseMood(id: SpeciesId, roll: number): Mood {
  const p = personalities[id];
  return roll < p.rest
    ? 'rest'
    : roll < p.rest + p.curious
      ? 'curious'
      : roll < p.rest + p.curious + p.happy
        ? 'happy'
        : 'explore';
}
export function moodDuration(mood: Mood, roll: number): number {
  return mood === 'rest'
    ? 5000 + roll * 4000
    : mood === 'explore'
      ? 7000 + roll * 5000
      : 2500 + roll * 2500;
}
