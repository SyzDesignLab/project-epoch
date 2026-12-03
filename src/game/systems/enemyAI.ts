import type { RaptorStrike } from './raptorCombat';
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
  readonly patrolVisits?:number;
  readonly observeLeft?:number;
  readonly alertLeft?:number;
  readonly calmLeft?:number;
  readonly facing?: WorldPoint;
  readonly strike?: RaptorStrike | null;
  readonly attackStep?: number;
  readonly biteWait?: number;
  readonly tailWait?: number;
  readonly hurtLeft?: number;
  readonly hurtDirection?: WorldPoint;
}

export const PATROL_OBSERVE_MS=1200;
export const RAPTOR_ALERT={raise:800,threat:400,calm:800} as const;
export const ALERT_TOTAL=RAPTOR_ALERT.raise+RAPTOR_ALERT.threat;
export function enemyPreparing(state:EnemyState):boolean{return state.mode==='chase'&&(state.alertLeft??0)>0;}
export function enemyPhase(state:EnemyState):'normal'|'alert'|'attack'|'calm'|'dead'{
 if(state.mode==='defeated'||state.health.current<=0)return 'dead';
 if(enemyPreparing(state))return 'alert';
 if(state.mode==='chase')return 'attack';
 if(state.mode==='return'&&(state.calmLeft??0)>0)return 'calm';
 return 'normal';
}
/** Deterministic per-creature cadence avoids synchronized patrol stops. */
export function patrolObserveEvery(id:string):number{return 3+([...id].reduce((n,c)=>n+c.charCodeAt(0),0)%3);}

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
  if (isDefeated(state.health)) return { ...state, mode: 'defeated',alertLeft:0,calmLeft:0,strike:null,hurtLeft:0,hurtDirection:undefined };
  if (!Number.isFinite(delta) || delta <= 0) return state;
  const playerDistance = distance(state.position, player);
  let mode = state.mode;
  if (mode === 'defeated') mode = 'return';
  const dt=Math.min(delta,100);
  if (mode === 'chase' && (playerDistance > definition.loseRange || distance(player, definition.spawn) > definition.leashRange)) {
    const raised=1-Math.max(0,(state.alertLeft??0)-RAPTOR_ALERT.threat)/RAPTOR_ALERT.raise;
    return {...state,mode:'return',alertLeft:0,observeLeft:0,calmLeft:RAPTOR_ALERT.calm*Math.max(0,Math.min(1,raised))};
  }
  if (mode === 'patrol' && playerDistance <= definition.detectRange && distance(player, definition.spawn) <= definition.leashRange)
    return {...state,mode:'chase',alertLeft:ALERT_TOTAL,calmLeft:0,observeLeft:0};
  if (mode === 'chase') {
    const left=state.alertLeft??0;
    if(left>0)return {...state,mode,alertLeft:Math.max(0,left-dt),observeLeft:0};
    return { ...state, mode, observeLeft:0, position: toward(state.position, player, definition.chaseSpeed, delta, definition.stopRange, obstacles,bounds) };
  }
  if (mode === 'return') {
    if((state.calmLeft??0)>0)return {...state,mode,calmLeft:Math.max(0,(state.calmLeft??0)-dt)};
    const position = toward(state.position, definition.spawn, definition.chaseSpeed, delta, 0, obstacles,bounds);
    return distance(position, definition.spawn) < 0.01
      ? { ...state, position: definition.spawn, mode: 'patrol', waypoint: 0, observeLeft:0 }
      : { ...state, position, mode, observeLeft:0 };
  }
  if((state.observeLeft??0)>0)return {...state,mode:'patrol',observeLeft:Math.max(0,(state.observeLeft??0)-Math.min(delta,100))};
  const target = definition.patrol[state.waypoint] ?? definition.spawn;
  const position = toward(state.position, target, definition.patrolSpeed, delta, 0, obstacles,bounds);
  const arrived=distance(position,target)<.01;
  const visits=(state.patrolVisits??0)+(arrived?1:0);
  return { ...state, position, mode:'patrol', waypoint:arrived?(state.waypoint+1)%Math.max(1,definition.patrol.length):state.waypoint,
    patrolVisits:visits,observeLeft:arrived&&visits%patrolObserveEvery(definition.id)===0?PATROL_OBSERVE_MS:0 };

}
