import { describe, it, expect } from 'vitest';
import { daylight } from './HabitatScene';
describe('local aquarium lighting', () => {
  it.each([
    [0, 0.72],
    [6, 0.72],
    [7, 0.86],
    [8, 1],
    [12, 1],
    [18, 1],
    [19, 0.86],
    [20, 0.72],
    [23, 0.72],
  ])('at hour %s brightness is %s', (hour, expected) =>
    {return expect(daylight(new Date(2026, 0, 1, hour))).toBeCloseTo(expected)},
  );
});
