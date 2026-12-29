export interface Creature {
  adoptedAt?: number;
  id: string;
  name: string;
  health: number;
  nutrition: number;
  happiness: number;
  friendship: number;
  updatedAt: number;
}
export type Care = 'feed' | 'pet' | 'clean' | 'play';
export const newCreature = (now = Date.now()): Creature => {return {
  id: 'finn',
  name: 'Finn',
  health: 90,
  nutrition: 75,
  happiness: 80,
  friendship: 0,
  updatedAt: now,
}};
export function advance(c: Creature, now: number): Creature {
  const hours = Math.min(24, Math.max(0, (now - c.updatedAt) / 3600000));
  return {
    ...c,
    health: Math.max(70, c.health - hours * 0.25),
    nutrition: Math.max(0, c.nutrition - (Math.max(0, now - c.updatedAt) / 86400000) * 20),
    happiness: Math.max(50, c.happiness - hours * 0.75),
    updatedAt: Math.max(now, c.updatedAt),
  };
}
export function care(c: Creature, action: Care, now = Date.now()): Creature {
  const next = advance(c, now);
  return {
    ...next,
    health: Math.min(100, next.health + (action === 'clean' ? 10 : action === 'feed' ? 2 : 0)),
    nutrition: Math.min(100, next.nutrition + (action === 'feed' ? 15 : 0)),
    happiness: Math.min(100, next.happiness + (action === 'pet' ? 12 : action === 'play' ? 15 : 0)),
    friendship: next.friendship + 1,
  };
}
