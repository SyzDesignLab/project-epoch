import { describe, expect, it } from 'vitest';
import { directionFromKey, directionVector, isWalkable, movePlayer, type Direction } from '../src/game/systems/movement';
import { SPAWN_POINT, WORLD_WIDTH } from '../src/game/config/dimensions';
import { PLAYER_RADIUS, WORLD_INSET } from '../src/game/config/primitiveTerrain';

const keys = (...values: Direction[]) => new Set(values);

describe('player movement', () => {
  it('maps supported keyboard controls', () => {
    expect(directionFromKey('W')).toBe('up');
    expect(directionFromKey('ArrowLeft')).toBe('left');
    expect(directionFromKey('x')).toBeUndefined();
  });
  it('cancels opposite directions', () => {
    expect(directionVector(keys('left', 'right', 'up', 'down'))).toEqual({ x: 0, y: 0 });
  });
  it('normalizes diagonals', () => {
    const diagonal = directionVector(keys('right', 'down'));
    expect(Math.hypot(diagonal.x, diagonal.y)).toBeCloseTo(1);
  });
  it('moves based on elapsed time', () => {
    expect(movePlayer(SPAWN_POINT, keys('right'), 100).x).toBeCloseTo(SPAWN_POINT.x + 13.5);
  });
  it('does not move without input', () => {
    expect(movePlayer(SPAWN_POINT, keys(), 100)).toEqual(SPAWN_POINT);
  });
  it('bounds long frames', () => {
    expect(movePlayer(SPAWN_POINT, keys('right'), 10000)).toEqual(movePlayer(SPAWN_POINT, keys('right'), 100));
    expect(movePlayer(SPAWN_POINT, keys('right'), Infinity)).toEqual(SPAWN_POINT);
  });
  it('clamps world boundaries including the player radius', () => {
    const edge = WORLD_WIDTH - WORLD_INSET - PLAYER_RADIUS;
    expect(movePlayer({ x: edge - 1, y: 270 }, keys('right'), 100).x).toBe(edge);
  });
  it('blocks an obstacle from the left', () => {
    const start = { x: 60, y: 110 };
    const result = movePlayer(start, keys('right'), 100);
    expect(result.x).toBeLessThanOrEqual(64);
    expect(isWalkable(result)).toBe(true);
  });
  it('slides along an obstacle without overlap', () => {
    const start = { x: 64, y: 110 };
    const result = movePlayer(start, keys('right', 'down'), 100);
    expect(result.y).toBeGreaterThan(start.y);
    expect(isWalkable(result)).toBe(true);
  });
  it('keeps the spawn walkable and rejects invalid positions', () => {
    expect(isWalkable(SPAWN_POINT)).toBe(true);
    expect(isWalkable({ x: 125, y: 110 })).toBe(false);
    expect(isWalkable({ x: 0, y: 0 })).toBe(false);
  });
});
