import type { WorldPoint, WorldBounds } from '../config/dimensions';
import type { Obstacle } from '../config/primitiveTerrain';
import type { EnemyDefinition } from '../../data/enemies';
import { enemyPreparing, tickEnemy, type EnemyState } from './enemyAI';

export type RaptorAttackKind = 'bite' | 'tail';
export interface RaptorStrike { readonly kind: RaptorAttackKind; readonly facing: WorldPoint; readonly recoveryLeft: number }
export const RAPTOR_STRIKES = {
  bite: { range: 45, windup: 500, recovery: 300, cooldown: 1200 },
  tail: { range: 45, windup: 500, recovery: 400, cooldown: 1600 },
} as const;
export const RAPTOR_SHARED_INTERVAL = 1200;
export const RAPTOR_HURT_MS = 180;
const unit = (a: WorldPoint, b: WorldPoint): WorldPoint | undefined => {
  const x = b.x - a.x, y = b.y - a.y, length = Math.hypot(x, y);
  return length > .001 && Number.isFinite(length) ? { x: x / length, y: y / length } : undefined;
};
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
type Outcome = 'start-bite' | 'start-tail' | 'hit' | 'dodge' | 'miss' | 'none';
export interface EnemyStrikeStep { state: EnemyState; wait: number; windup: number; outcome: Outcome }
type CanHit = (a: WorldPoint, b: WorldPoint, range: number) => boolean;
/** Shared single/population attack simulation. Existing hit visibility is supplied by combat. */
export function stepEnemyStrike(previous: EnemyState, definition: EnemyDefinition, player: WorldPoint,
  dodgeOrigin: WorldPoint, dodgeTime: number, wait: number, windup: number, dt: number,
  obstacles: readonly Obstacle[], bounds: WorldBounds | undefined, canHit: CanHit): EnemyStrikeStep {
  const biteWait = Math.max(0, (previous.biteWait ?? 0) - dt);
  const tailWait = Math.max(0, (previous.tailWait ?? 0) - dt);
  const hurtLeft = Math.max(0, (previous.hurtLeft ?? 0) - dt);
  let state: EnemyState = { ...tickEnemy(previous, definition, player, dt, obstacles, bounds), biteWait, tailWait, hurtLeft };
  const toward = unit(state.position, player), motion = unit(previous.position, state.position);
  const facing = motion ?? previous.facing ?? toward ?? { x: 0, y: 1 };
  state = { ...state, facing };
  const result = (outcome: Outcome = 'none'): EnemyStrikeStep => ({ state, wait, windup, outcome });
  if (state.mode !== 'chase' || enemyPreparing(state) || enemyPreparing(previous)) {
    state = { ...state, strike: null, hurtLeft:state.mode==='defeated'?0:hurtLeft, facing: state.mode === 'chase' ? toward ?? facing : facing };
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
      state = { ...state, strike: { ...strike, recoveryLeft: spec.recovery },
        biteWait: strike.kind === 'bite' ? spec.cooldown : biteWait,
        tailWait: strike.kind === 'tail' ? spec.cooldown : tailWait };
      wait = RAPTOR_SHARED_INTERVAL;
      const eligible = (p: WorldPoint) => inStrikeSector(strike.kind, state.position, strike.facing, p) && canHit(state.position, p, spec.range);
      const hit = eligible(player), protectedAtImpact = dodgeTime > 0 && before <= dodgeTime;
      return result(protectedAtImpact && (hit || eligible(dodgeOrigin)) ? 'dodge' : hit && !protectedAtImpact ? 'hit' : 'miss');
    }
    const remaining = Math.max(0, strike.recoveryLeft - dt);
    state = { ...state, strike: remaining ? { ...strike, recoveryLeft: remaining } : null };
    return result();
  }
  // At melee distance preserve the established heading and ground position.
  // Otherwise turning/chasing every frame makes the rear sector unreachable.
  const close = Math.hypot(player.x-previous.position.x,player.y-previous.position.y)<=Math.max(RAPTOR_STRIKES.bite.range,RAPTOR_STRIKES.tail.range);
  const attackFacing = close ? previous.facing ?? facing : facing;
  state = { ...state, strike: null, facing:attackFacing, ...(close?{position:previous.position}:{}) };
  if (wait > 0) return result();
  for (const kind of ['bite', 'tail'] as const) {
    if ((kind === 'bite' ? biteWait : tailWait) > 0) continue;
    const spec = RAPTOR_STRIKES[kind];
    if (!inStrikeSector(kind, state.position, attackFacing, player) || !canHit(state.position, player, spec.range)) continue;
    state = { ...state, strike: { kind, facing:attackFacing, recoveryLeft: 0 } };
    windup = spec.windup;
    return result(kind === 'bite' ? 'start-bite' : 'start-tail');
  }
  if (toward) state = { ...state, facing: toward };
  return result();
}
