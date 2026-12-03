import type { WorldPoint, WorldBounds } from '../config/dimensions';
import type { Obstacle } from '../config/primitiveTerrain';
import type { EnemyDefinition } from '../../data/enemies';
import { enemyPreparing, tickEnemy, type EnemyState } from './enemyAI';
import { moveWithCollision } from './movement';

export type RaptorAttackKind = 'bite' | 'tail';
export interface RaptorStrike { readonly kind: RaptorAttackKind; readonly facing: WorldPoint; readonly recoveryLeft: number; readonly tailAim?: WorldPoint; readonly entryFacing?: WorldPoint }
export const RAPTOR_STRIKES = {
  bite: { range: 45, windup: 500, recovery: 300, cooldown: 1200, multiplier: 1 },
  tail: { range: 45, windup: 800, recovery: 500, cooldown: 1600, multiplier: 2 },
} as const;
export const RAPTOR_SHARED_INTERVAL = 1200;
export const RAPTOR_HURT_MS = 420;
export const RAPTOR_RECOIL_MS=140;
export const RAPTOR_RECOIL_DISTANCE=12;
export const RAPTOR_ATTACK_CYCLE=['bite','bite','bite','tail'] as const;
export function nextRaptorAttack(step:number|undefined):RaptorAttackKind{return RAPTOR_ATTACK_CYCLE[(step??0)%4]??'bite';}
export function raptorAttackPower(base:number,kind:RaptorAttackKind){return base*RAPTOR_STRIKES[kind].multiplier;}
const unit = (a: WorldPoint, b: WorldPoint): WorldPoint | undefined => {
  const x = b.x - a.x, y = b.y - a.y, length = Math.hypot(x, y);
  return length > .001 && Number.isFinite(length) ? { x: x / length, y: y / length } : undefined;
};
/** Physical recoil away from the attacker. No damage or attack-cycle change. */
export function beginRaptorHurt(state:EnemyState,attacker:WorldPoint):EnemyState{
 const direction=unit(attacker,state.position)??(state.facing?{x:-state.facing.x,y:-state.facing.y}:{x:0,y:1});
 return {...state,hurtLeft:RAPTOR_HURT_MS,hurtDirection:direction};
}
export function recoilTravel(before:number,after:number):number{
 const progress=(left:number)=>Math.max(0,Math.min(1,(RAPTOR_HURT_MS-left)/RAPTOR_RECOIL_MS));
 const ease=(t:number)=>1-(1-t)*(1-t);
 return RAPTOR_RECOIL_DISTANCE*Math.max(0,ease(progress(after))-ease(progress(before)));
}
/** Bite is a forward 120-degree sector. Tail covers the sides and rear. */
export function inStrikeSector(kind: RaptorAttackKind, origin: WorldPoint, facing: WorldPoint, target: WorldPoint): boolean {
  const d = Math.hypot(target.x - origin.x, target.y - origin.y);
  if (!Number.isFinite(d) || d > RAPTOR_STRIKES[kind].range) return false;
  const dir = unit(origin, target), heading = unit({ x: 0, y: 0 }, facing);
  if (!heading) return false;
  if (!dir) return kind === 'bite';
  const dot = dir.x * heading.x + dir.y * heading.y;
  return kind === 'bite' ? dot >= .5 - 1e-9 : dot <= .25;
}
/** One committed target direction drives the directional art and the hit sector.
 * 8 screen-space directions, with 60 degrees to either side of the aim. */
export function quantizedTailAim(origin:WorldPoint,target:WorldPoint):WorldPoint|undefined{
 const direction=unit(origin,target);if(!direction)return undefined;
 const angle=Math.round(Math.atan2(direction.y,direction.x)/(Math.PI/4))*Math.PI/4;
 return {x:Math.abs(Math.cos(angle))<1e-9?0:Math.cos(angle),y:Math.abs(Math.sin(angle))<1e-9?0:Math.sin(angle)};
}
export function inAimedTailSector(origin:WorldPoint,aim:WorldPoint,target:WorldPoint):boolean{
 const d=Math.hypot(target.x-origin.x,target.y-origin.y);
 if(!Number.isFinite(d)||d>RAPTOR_STRIKES.tail.range)return false;
 const heading=unit({x:0,y:0},aim),dir=unit(origin,target);
 return !!heading&&(!dir||dir.x*heading.x+dir.y*heading.y>=.5-1e-9);
}
type Outcome = 'start-bite' | 'start-tail' | 'hit' | 'dodge' | 'miss' | 'none';
export interface EnemyStrikeStep { state: EnemyState; wait: number; windup: number; outcome: Outcome }
type CanHit = (a: WorldPoint, b: WorldPoint, range: number) => boolean;
/** Shared single/population attack simulation. Existing hit visibility is supplied by combat. */
export function stepEnemyStrike(previous: EnemyState, definition: EnemyDefinition, player: WorldPoint,
  dodgeOrigin: WorldPoint, dodgeTime: number, wait: number, windup: number, dt: number,
  obstacles: readonly Obstacle[], bounds: WorldBounds | undefined, canHit: CanHit): EnemyStrikeStep {
  const biteWait = Math.max(0, (previous.biteWait ?? 0) - dt);
  const tailWait = Math.max(0, (previous.tailWait ?? 0) - dt);
  const hurtBefore=previous.hurtLeft??0,hurtLeft=Math.max(0,hurtBefore-dt);
  const reacting=hurtBefore>0&&!!previous.hurtDirection&&previous.health.current>0;
  if(reacting){
    const position=moveWithCollision(previous.position,previous.hurtDirection!,recoilTravel(hurtBefore,hurtLeft),obstacles,bounds);
    previous={...previous,position};
  }
  let state: EnemyState = { ...tickEnemy(previous, definition, player, dt, obstacles, bounds), biteWait, tailWait, hurtLeft };
  // Preserve the committed strike, but do not chase into the recoil.
  if(reacting&&state.mode!=='defeated')state={...state,position:previous.position};
  const toward = unit(state.position, player), motion = unit(previous.position, state.position);
  const facing = motion ?? previous.facing ?? toward ?? { x: 0, y: 1 };
  state = { ...state, facing };
  const result = (outcome: Outcome = 'none'): EnemyStrikeStep => ({ state, wait, windup, outcome });
  if (state.mode !== 'chase' || enemyPreparing(state) || enemyPreparing(previous)) {
    state = { ...state, strike: null, attackStep:state.mode==='chase'?previous.attackStep??0:0, hurtLeft:state.mode==='defeated'?0:hurtLeft, facing: state.mode === 'chase' ? toward ?? facing : facing };
    windup = 0;
    return result();
  }
  const active = previous.strike;
  if (windup > 0 || (active && active.recoveryLeft > 0)) {
    const strike: RaptorStrike = active ?? { kind: 'bite', facing: previous.facing ?? unit(previous.position, player) ?? facing, recoveryLeft: 0 };
    state = { ...state, position: previous.position, facing: strike.facing, strike };
    if (windup > 0) {
      const before = windup;
      windup = Math.max(0, windup - dt);
      if (windup > 0) return result();
      const spec = RAPTOR_STRIKES[strike.kind];
      state = { ...state, attackStep:((previous.attackStep??0)+1)%4, strike: { ...strike, recoveryLeft: spec.recovery },
        biteWait: strike.kind === 'bite' ? spec.cooldown : biteWait,
        tailWait: strike.kind === 'tail' ? spec.cooldown : tailWait };
      wait = RAPTOR_SHARED_INTERVAL;
      const eligible = (p: WorldPoint) => (strike.kind==='tail'&&strike.tailAim?inAimedTailSector(state.position,strike.tailAim,p):inStrikeSector(strike.kind,state.position,strike.facing,p)) && canHit(state.position,p,spec.range);
      const hit = eligible(player), protectedAtImpact = dodgeTime > 0 && before <= dodgeTime;
      return result(protectedAtImpact && (hit || eligible(dodgeOrigin)) ? 'dodge' : hit && !protectedAtImpact ? 'hit' : 'miss');
    }
    const remaining = Math.max(0, strike.recoveryLeft - dt);
    state = { ...state, strike: remaining ? { ...strike, recoveryLeft: remaining } : null };
    return result();
  }
  if(reacting){state={...state,strike:null};return result();}
  // Each raptor owns its own 3-bite/1-tail cycle. Resolved attacks,
  // including misses and dodges, advance it; never substitute a bite.
  const close=Math.hypot(player.x-previous.position.x,player.y-previous.position.y)<=RAPTOR_STRIKES.bite.range;
  let attackFacing=close?previous.facing??facing:facing;
  state={...state,strike:null,facing:attackFacing,...(close?{position:previous.position}:{})};
  if(wait>0)return result();
  const kind=nextRaptorAttack(previous.attackStep),spec=RAPTOR_STRIKES[kind];
  if((kind==='bite'?biteWait:tailWait)>0)return result();
  if(!canHit(state.position,player,spec.range))return result();
  const direction=unit(state.position,player);
  const entryFacing=attackFacing;
  const tailAim=kind==='tail'?quantizedTailAim(state.position,player)??{x:-attackFacing.x,y:-attackFacing.y}:undefined;
  if(tailAim){
    // Head away, tail toward the committed target. Do not follow a moving
    // target after this instant; it can leave the actual sweep sector.
    attackFacing={x:tailAim.x===0?0:-tailAim.x,y:tailAim.y===0?0:-tailAim.y};
    if(!inAimedTailSector(state.position,tailAim,player))return result();
  }else{
    if(direction)attackFacing=direction;
    if(!inStrikeSector(kind,state.position,attackFacing,player))return result();
  }
  state={...state,facing:attackFacing,strike:{kind,facing:attackFacing,recoveryLeft:0,...(tailAim?{tailAim,entryFacing}:{})}};
  windup=spec.windup;
  return result(kind==='bite'?'start-bite':'start-tail');
}
