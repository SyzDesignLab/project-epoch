import { describe, expect, it } from 'vitest';
import { navigation, routeFromHash, routeHref } from '../src/app/navigation';

describe('game navigation', () => {
  it('provides ten unique routes', () => {
    expect(navigation).toHaveLength(10);
    expect(new Set(navigation.map((entry) => entry.id)).size).toBe(10);
  });
  it('round trips every route', () => {
    for (const entry of navigation) {
      expect(routeFromHash(routeHref(entry.id))).toBe(entry.id);
    }
  });
  it('allows the development-only lab without changing main navigation',()=>{expect(routeFromHash('#/eve-lab')).toBe('eve-lab');expect(routeFromHash('#/raptor-lab')).toBe('raptor-lab');});
  it('falls back to home for empty or unknown paths', () => {
    expect(routeFromHash('')).toBe('home');
    expect(routeFromHash('#/unknown')).toBe('home');
  });
});
