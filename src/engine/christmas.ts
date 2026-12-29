import type { Creature } from './creature';
export const christmasBiomes = ['reef', 'fresh', 'ocean', 'festive'] as const;
export type ChristmasBiome = (typeof christmasBiomes)[number];
export function christmasActive(date: Date) {
  return (
    date.getMonth() === 11 &&
    ((date.getDate() === 24 && date.getHours() >= 21) ||
      date.getDate() === 25 ||
      date.getDate() === 26)
  );
}
export function santaVisit(date: Date, preview = false) {
  const start = new Date(date.getFullYear(), 11, 24, 21).getTime();
  const slot = Math.floor(
    (preview ? date.getTime() : Math.max(0, date.getTime() - start)) / 300000,
  );
  return { slot, biome: christmasBiomes[slot % 4] };
}
export type GiftKind = 'stars' | 'candy cane' | 'happiness';
export function giftReward(c: Creature, kind: GiftKind): Creature {
  return {
    ...c,
    friendship: c.friendship + (kind === 'stars' ? 5 : 0),
    nutrition: Math.min(100, c.nutrition + (kind === 'candy cane' ? 15 : 0)),
    happiness: Math.min(100, c.happiness + (kind === 'happiness' ? 15 : 0)),
  };
}
