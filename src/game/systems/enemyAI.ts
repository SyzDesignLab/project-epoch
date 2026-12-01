import type { EnemyDefinition } from '../../data/enemies';
import { LEGACY_BOUNDS,type WorldBounds,type WorldPoint } from '../config/dimensions';
import { primitiveObstacles, type Obstacle } from '../config/primitiveTerrain';
import { moveWithCollision } from './movement';
import { createHealth, isDefeated, type Health } from './health';

export type EnemyMode = 'patrol' | 'chase' | 'return' | 'defeated';
export interface EnemyState {
  readonly position: WorldPoint;
  readonly mode: EnemyMode;
  readonly waypoint: number;
  readonly health: Health;
}

const distance = (a: WorldPoint, b: WorldPoint) => Math.hypot(a.x - b.x, a.y - b.y);

export function spawnEnemy(definition: EnemyDefinition): EnemyState {
  return { position: definition.spawn, mode: 'patrol', waypoint: 0, health: createHealth(definition.maxHealth) };
}

function toward(position: WorldPoint, target: WorldPoint, speed: number, delta: number, stop = 0, obstacles: readonly Obstacle[] = primitiveObstacles,bounds:WorldBounds=LEGACY_BOUNDS): WorldPoint {
  const length = distance(position, target);
  if (length <= stop || !Number.isFinite(delta) || delta <= 0) return position;
  const travel = Math.min(length - stop, speed * Math.min(delta, 100) / 1000);
  return moveWithCollision(position, { x: (target.x - position.x) / length, y: (target.y - position.y) / length }, travel, obstacles,bounds);
}

/** No attacks or rewards in Batch 011. Returning enemies do not reacquire until home. */
export function tickEnemy(state: EnemyState, definition: EnemyDefinition, player: WorldPoint, delta: number, obstacles: readonly Obstacle[] = primitiveObstacles,bounds:WorldBounds=LEGACY_BOUNDS): EnemyState {
  if (isDefeated(state.health)) return { ...state, mode: 'defeated' };
  if (!Number.isFinite(delta) || delta <= 0) return state;
  const playerDistance = distance(state.position, player);
  let mode = state.mode;
  if (mode === 'defeated') mode = 'return';
  if (mode === 'chase' && (playerDistance > definition.loseRange || distance(player, definition.spawn) > definition.leashRange)) mode = 'return';
  if (mode === 'patrol' && playerDistance <= definition.detectRange && distance(player, definition.spawn) <= definition.leashRange) mode = 'chase';
  if (mode === 'chase') return { ...state, mode, position: toward(state.position, player, definition.chaseSpeed, delta, definition.stopRange, obstacles,bounds) };
  if (mode === 'return') {
    const position = toward(state.position, definition.spawn, definition.chaseSpeed, delta, 0, obstacles,bounds);
    return distance(position, definition.spawn) < 0.01
      ? { ...state, position: definition.spawn, mode: 'patrol', waypoint: 0 }
      : { ...state, position, mode };
  }
  const target = definition.patrol[state.waypoint] ?? definition.spawn;
  const position = toward(state.position, target, definition.patrolSpeed, delta, 0, obstacles,bounds);
  return { ...state, position, mode: 'patrol', waypoint: distance(position, target) < 0.01 ? (state.waypoint + 1) % Math.max(1, definition.patrol.length) : state.waypoint };
}
