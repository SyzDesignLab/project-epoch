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
  readonly observeLeft?:number;
  readonly patrolVisits?:number;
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
  if (mode === 'chase') return { ...state, mode, observeLeft:0, position: toward(state.position, player, definition.chaseSpeed, delta, definition.stopRange, obstacles,bounds) };
  if (mode === 'return') {
    const position = toward(state.position, definition.spawn, definition.chaseSpeed, delta, 0, obstacles,bounds);
    return distance(position, definition.spawn) < 0.01
      ? { ...state, position: definition.spawn, mode: 'patrol', waypoint: 0 }
      : { ...state, position, mode };
  }
  // Raptor observations are short patrol pauses, not an extra combat state. Detection above can interrupt them immediately.
  if(definition.species==='raptor'&&(state.observeLeft??0)>0)return {...state,mode:'patrol',observeLeft:Math.max(0,(state.observeLeft??0)-Math.min(100,delta))};
  const target = definition.patrol[state.waypoint] ?? definition.spawn;
  const position = toward(state.position, target, definition.patrolSpeed, delta, 0, obstacles,bounds);
  const arrived=distance(position,target)<.01;
  const waypoint=arrived?(state.waypoint+1)%Math.max(1,definition.patrol.length):state.waypoint;
  if(definition.species==='raptor'&&arrived){
    const patrolVisits=(state.patrolVisits??0)+1;
    const hash=(Math.imul(Math.round(definition.spawn.x),73856093)^Math.imul(Math.round(definition.spawn.y),19349663)^Math.imul(patrolVisits,83492791))>>>0;
    const observeLeft=patrolVisits%2===0&&hash%3!==0?1300+hash%500:0;
    return {...state,position,mode:'patrol',waypoint,patrolVisits,observeLeft};
  }
  return {...state,position,mode:'patrol',waypoint};
}
