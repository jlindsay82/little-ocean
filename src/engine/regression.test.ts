import { describe, it, expect } from 'vitest';
import { advance, care, newCreature, type Care } from './creature';
import { chooseMood, moodDuration, personalities } from './behaviour';
import { speciesIds, species, habitats } from './species';
import { pixelSprite } from '../pixel/sprites';
import { animationFrames, mouthAnchor } from '../pixel/AnimatedCreature';
describe('care regression', () => {
  it.each([
    ['feed', 92, 90, 80],
    ['pet', 90, 75, 92],
    ['clean', 100, 75, 80],
    ['play', 90, 75, 95],
  ] as const)('%s updates only intended stats', (action, health, nutrition, happiness) => {
    const original = newCreature(0);
    expect(care(original, action, 0)).toEqual({
      ...original,
      health,
      nutrition,
      happiness,
      friendship: 1,
    });
    expect(original).toEqual(newCreature(0));
  });
  it('caps offline decay at 24 hours', () => {
    const c = newCreature(0);
    expect(advance(c, 48 * 3600000)).toEqual({
      ...advance(c, 24 * 3600000),
      nutrition: 35,
      updatedAt: 48 * 3600000,
    });
  });
  it('preserves friendship and safety floors across repeated absences', () => {
    let c = { ...newCreature(0), friendship: 42 };
    for (let i = 1; i <= 100; i++) c = advance(c, i * 86400000);
    expect(c).toMatchObject({ health: 70, nutrition: 0, happiness: 50, friendship: 42 });
  });
  it.each(['feed', 'pet', 'clean', 'play'] as Care[])('%s never exceeds 100', (action) => {
    let c = newCreature(0);
    for (let i = 0; i < 30; i++) c = care(c, action, 0);
    expect(Math.max(c.health, c.nutrition, c.happiness)).toBeLessThanOrEqual(100);
    expect(c.friendship).toBe(30);
  });
});
describe('species and behaviour', () => {
  it('has nine unique friends and three habitats', () => {
    expect(new Set(speciesIds).size).toBe(9);
    expect(Object.keys(habitats)).toHaveLength(3);
  });
  it.each(speciesIds)('%s has valid habitat and mood probabilities', (id) => {
    const p = personalities[id];
    expect(habitats[species[id].habitat]).toBeDefined();
    expect(p.rest + p.curious + p.happy).toBeLessThan(1);
    expect(chooseMood(id, 0)).toBe('rest');
    expect(chooseMood(id, p.rest + p.curious / 2)).toBe('curious');
    expect(chooseMood(id, p.rest + p.curious + p.happy / 2)).toBe('happy');
    expect(chooseMood(id, 0.999)).toBe('explore');
  });
  it('bounds mood durations', () => {
    expect(moodDuration('rest', 0)).toBe(5000);
    expect(moodDuration('explore', 1)).toBe(12000);
    expect(moodDuration('happy', 1)).toBe(5000);
    expect(moodDuration('curious', 0)).toBe(2500);
  });
});
describe('sprite assets', () => {
  it.each(speciesIds)('%s has SVG artwork, four frames and a valid mouth anchor', (id) => {
    expect(pixelSprite(id)).toMatch(/^data:image\/svg\+xml/);
    const frames = animationFrames(id);
    expect(frames).toHaveLength(4);
    for (const frame of frames)
      expect(decodeURIComponent(frame.slice(frame.indexOf(',') + 1))).toContain('</svg>');
    for (const coordinate of mouthAnchor(id)) {
      expect(coordinate).toBeGreaterThan(0);
      expect(coordinate).toBeLessThan(1);
    }
  });
});
