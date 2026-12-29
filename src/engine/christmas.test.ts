import { describe, it, expect } from 'vitest';
import { christmasActive, santaVisit, giftReward } from './christmas';
import { newCreature } from './creature';
describe('Christmas event', () => {
  it('uses local annual boundaries', () => {
    expect(christmasActive(new Date(2026, 11, 24, 20, 59))).toBe(false);
    expect(christmasActive(new Date(2026, 11, 24, 21))).toBe(true);
    expect(christmasActive(new Date(2027, 11, 26, 23, 59))).toBe(true);
    expect(christmasActive(new Date(2027, 11, 27))).toBe(false);
  });
  it('rotates every five minutes', () => {
    expect(santaVisit(new Date(2026, 11, 24, 21)).biome).toBe('reef');
    expect(santaVisit(new Date(2026, 11, 24, 21, 5)).biome).toBe('fresh');
    expect(santaVisit(new Date(2026, 11, 24, 21, 20)).biome).toBe('reef');
  });
  it('rewards safely', () => {
    expect(giftReward(newCreature(), 'stars').friendship).toBe(5);
    expect(giftReward({ ...newCreature(), nutrition: 98 }, 'candy cane').nutrition).toBe(100);
  });
});
