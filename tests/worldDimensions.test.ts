import { describe, expect, it } from 'vitest';
import { SPAWN_POINT, WORLD_HEIGHT, WORLD_WIDTH, toWorldPoint } from '../src/game/config/dimensions';

describe('world coordinate contract', () => {
  it('places spawn in center', () => {
    expect(SPAWN_POINT).toEqual({ x: WORLD_WIDTH / 2, y: WORLD_HEIGHT / 2 });
  });
  it('rounds pointer coordinates', () => {
    expect(toWorldPoint(12.4, 30.8)).toEqual({ x: 12, y: 31 });
  });
  it('clamps positions to world bounds', () => {
    expect(toWorldPoint(-10, 1000)).toEqual({ x: 0, y: WORLD_HEIGHT });
    expect(toWorldPoint(10000, -20)).toEqual({ x: WORLD_WIDTH, y: 0 });
  });
});
