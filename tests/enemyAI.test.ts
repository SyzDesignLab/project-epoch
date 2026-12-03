import { describe, expect, it } from 'vitest';
import { primitiveEnemy as def } from '../src/data/enemies';
import { spawnEnemy, tickEnemy, PATROL_OBSERVE_MS, patrolObserveEvery, ALERT_TOTAL, RAPTOR_ALERT, enemyPreparing } from '../src/game/systems/enemyAI';
import { isWalkable } from '../src/game/systems/movement';
import { createHealth, applyDamage, isDefeated } from '../src/game/systems/health';

const far = { x: 100, y: 300 };

describe('enemy AI', () => {
  it('spawns with full health and valid patrol points', () => {
    const state = spawnEnemy(def);
    expect(state.mode).toBe('patrol');
    expect(state.health).toEqual({ current: 30, max: 30 });
    expect([def.spawn, ...def.patrol].every(point => isWalkable(point))).toBe(true);
  });
  it('patrols toward the next waypoint at patrol speed', () => {
    const state = tickEnemy(spawnEnemy(def), def, far, 100);
    expect(state.position.x).toBeCloseTo(def.spawn.x + 3.5);
    expect(state.mode).toBe('patrol');
  });
  it('advances waypoint at arrival', () => {
    const state = tickEnemy({ ...spawnEnemy(def), position: def.patrol[0]! }, def, far, 16);
    expect(state.waypoint).toBe(1);
  });
  it('occasionally stops at a patrol waypoint to observe, and immediately chases when detected',()=>{
    const before={...spawnEnemy(def),position:def.patrol[0]!,patrolVisits:patrolObserveEvery(def.id)-1};
    const observing=tickEnemy(before,def,far,16);
    expect(observing.observeLeft).toBe(PATROL_OBSERVE_MS);
    expect(tickEnemy(observing,def,far,100).position).toEqual(observing.position);
    const chase=tickEnemy(observing,def,{x:observing.position.x,y:observing.position.y+80},100);
    expect(chase.mode).toBe('chase');expect(chase.observeLeft).toBe(0);
    let after=observing;for(let n=0;n<12;n++)after=tickEnemy(after,def,far,100);
    expect(after.observeLeft).toBe(0);
  });
  it('detects nearby players and chases without mutating input', () => {
    const before = spawnEnemy(def);
    const state = tickEnemy(before, def, { x: 575, y: 180 }, 100);
    expect(state.mode).toBe('chase');
    expect(state.position).toEqual(before.position);
    expect(enemyPreparing(state)).toBe(true);
    let ready=state;for(let i=0;i<ALERT_TOTAL/100;i++)ready=tickEnemy(ready,def,{x:575,y:180},100);
    expect(enemyPreparing(ready)).toBe(false);
    expect(tickEnemy(ready,def,{x:575,y:180},100).position.y).toBeCloseTo(93.5);
    expect(before.position).toEqual(def.spawn);
  });
  it('stops within contact range instead of walking into player', () => {
    const player = { x: 575, y: 120 };
    const state = tickEnemy({...spawnEnemy(def),mode:'chase'}, def, player, 100);
    expect(state.position.y).toBeCloseTo(82);
    expect(tickEnemy(state, def, player, 100).position).toEqual(state.position);
  });
  it('returns when player escapes detection or leash', () => {
    const chasing = { ...spawnEnemy(def), mode: 'chase' as const, position: { x: 575, y: 180 } };
    const state = tickEnemy(chasing, def, far, 100);
    expect(state.mode).toBe('return');
    expect(state.position).toEqual(chasing.position);
    expect(state.calmLeft).toBe(RAPTOR_ALERT.calm);
    let calm=state;for(let i=0;i<RAPTOR_ALERT.calm/100;i++)calm=tickEnemy(calm,def,far,100);
    expect(tickEnemy(calm,def,far,100).position.y).toBeLessThan(180);
    expect(tickEnemy(state, def, { x: 575, y: 180 }, 100).mode).toBe('return');
  });
  it('resumes patrol upon returning home', () => {
    const state = tickEnemy({ ...spawnEnemy(def), mode: 'return', position: { x: 575, y: 81 } }, def, far, 100);
    expect(state.mode).toBe('patrol');
    expect(state.position).toEqual(def.spawn);
  });
  it('respects terrain and long frame limits', () => {
    const start = { ...spawnEnemy(def), mode: 'chase' as const, position: { x: 710, y: 125 } };
    const result = tickEnemy(start, { ...def, leashRange: 500 }, { x: 850, y: 125 }, 10000);
    expect(isWalkable(result.position)).toBe(true);
    expect(result.position.x).toBeLessThanOrEqual(713);
  });
  it('defeated enemies stop', () => {
    const start = { ...spawnEnemy(def), health: createHealth(30, 0) };
    const state = tickEnemy(start, def, far, 100);
    expect(state.mode).toBe('defeated');
    expect(state.position).toEqual(start.position);
  });
});

describe('health contract', () => {
  it('clamps damage to zero and preserves previous health', () => {
    const health = createHealth(30);
    expect(applyDamage(health, 5)).toEqual({ current: 25, max: 30 });
    expect(isDefeated(applyDamage(health, 100))).toBe(true);
    expect(health.current).toBe(30);
  });
  it('rejects invalid health or damage', () => {
    expect(() => createHealth(0)).toThrow();
    expect(() => createHealth(30, 31)).toThrow();
    expect(() => applyDamage(createHealth(30), -1)).toThrow();
  });
});

import {effectiveStats,emptyMastery} from '../src/core/progression/mastery';
it('makes the raptor faster than even maximum normal running, with a territorial escape route',()=>{
 const maxSpeed=effectiveStats(5,{...emptyMastery,running:100}).speed;
 expect(def.chaseSpeed).toBeGreaterThan(maxSpeed);
 const start={...spawnEnemy(def),mode:'chase' as const,position:{x:575,y:260}};
 const inside={x:575,y:319},outside={x:575,y:321};
 expect(tickEnemy(start,def,inside,100,[]).mode).toBe('chase');
 expect(tickEnemy(start,def,outside,100,[]).mode).toBe('return');
});
