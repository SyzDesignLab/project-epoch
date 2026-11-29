import { describe, expect, it } from 'vitest';
import { navigation, routeFromHash, routeHref } from '../src/app/navigation';

describe('game navigation', () => {
  it('provides nine unique routes', () => {
    expect(navigation).toHaveLength(9);
    expect(new Set(navigation.map((entry) => entry.id)).size).toBe(9);
  });
  it('round trips every route', () => {
    for (const entry of navigation) {
      expect(routeFromHash(routeHref(entry.id))).toBe(entry.id);
    }
  });
  it('falls back to home for empty or unknown paths', () => {
    expect(routeFromHash('')).toBe('home');
    expect(routeFromHash('#/unknown')).toBe('home');
  });
});
