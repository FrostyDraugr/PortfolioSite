import { describe, it, expect } from 'vitest';
import { scaleBars } from '../../src/lib/bars';

describe('scaleBars', () => {
  it('scales the largest value to 100', () => {
    const out = scaleBars([{ label: 'Raid', value: 45.5 }, { label: 'Patrol', value: 18.2 }]);
    expect(out[0].width).toBe(100);
    expect(out[1].width).toBeCloseTo(40, 5);
  });
  it('handles all zeros', () => {
    expect(scaleBars([{ label: 'x', value: 0 }])[0].width).toBe(0);
  });
  it('handles an empty list', () => {
    expect(scaleBars([])).toEqual([]);
  });
});
