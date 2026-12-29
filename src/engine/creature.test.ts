import { describe, it, expect } from 'vitest';
import { advance, care, newCreature } from './creature';
describe('gentle care', () => {
  it('keeps creatures safe indefinitely', () => {
    const c = newCreature(0);
    const next = advance(c, 1e12);
    expect(next.health).toBeGreaterThanOrEqual(70);
    expect(next.nutrition).toBeGreaterThanOrEqual(0);
    expect(next.happiness).toBeGreaterThanOrEqual(50);
    expect(next.friendship).toBe(c.friendship);
  });
  it('caps stats and rewards friendship', () => {
    let c = newCreature(0);
    for (let i = 0; i < 20; i++) c = care(c, 'feed', 0);
    expect(c.nutrition).toBe(100);
    expect(c.friendship).toBe(20);
  });
  it('handles clock reversal', () =>
    {return expect(advance(newCreature(100), 0)).toEqual(newCreature(100))});
});
