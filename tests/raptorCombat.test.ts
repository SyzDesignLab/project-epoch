import { describe, expect, it } from 'vitest';
import { primitiveEnemy as def } from '../src/data/enemies';
import { createInitialGameState } from '../src/core/model/gameState';
import { spawnEnemy, type EnemyState } from '../src/game/systems/enemyAI';
import { RAPTOR_STRIKES, inStrikeSector, inAimedTailSector, quantizedTailAim, stepEnemyStrike, beginRaptorHurt, recoilTravel, RAPTOR_HURT_MS, RAPTOR_RECOIL_DISTANCE } from '../src/game/systems/raptorCombat';
import { startCombat, stepCombat, canHit, type CombatState } from '../src/game/systems/combat';
import { fixedPrimitiveMap } from '../src/game/maps/primitiveMap';
const origin = def.spawn, front = { x: origin.x + 38, y: origin.y }, back = { x: origin.x - 38, y: origin.y }, side = { x: origin.x, y: origin.y + 38 };
const east = { x: 1, y: 0 };
const initial: EnemyState = { ...spawnEnemy(def), mode: 'chase', facing: east };
const step = (state: EnemyState, player = front, windup = 0, wait = 0, dt = 100, dodgeTime = 0, dodgeOrigin = player) =>
  stepEnemyStrike(state, def, player, dodgeOrigin, dodgeTime, wait, windup, dt, [], undefined, (a,b,r)=>canHit(a,b,r,[]));
describe('directional raptor strikes', () => {
  it('separates frontal bite and side/rear tail, with a bounded radius', () => {
    expect(inStrikeSector('bite',origin,east,front)).toBe(true);
    expect(inStrikeSector('bite',origin,east,back)).toBe(false);
    expect(inStrikeSector('tail',origin,east,front)).toBe(false);
    expect(inStrikeSector('tail',origin,east,side)).toBe(true);
    expect(inStrikeSector('tail',origin,east,back)).toBe(true);
    expect(inStrikeSector('tail',origin,east,{x:origin.x-46,y:origin.y})).toBe(false);
  });
  it('locks heading and position, misses if the player circles behind, then recovers', () => {
    let s=step(initial);
    expect(s.outcome).toBe('start-bite');
    for(let i=0;i<5;i++)s=step(s.state,back,s.windup,s.wait);
    expect(s.outcome).toBe('miss');
    expect(s.state.position).toEqual(origin);
    expect(s.state.strike?.facing).toEqual(east);
    expect(s.state.strike?.recoveryLeft).toBe(RAPTOR_STRIKES.bite.recovery);
    const after=step(s.state,back,s.windup,s.wait-100);
    expect(after.outcome).toBe('none');
    expect(after.state.position).toEqual(origin);
  });
  it('starts tail against rear targets, hits only once, and uses the tail cooldown', () => {
    let s=step({...initial,attackStep:3},back);
    expect(s.outcome).toBe('start-tail');
    for(let i=0;i<8;i++)s=step(s.state,back,s.windup,s.wait);
    expect(s.outcome).toBe('hit');
    expect(s.state.tailWait).toBe(RAPTOR_STRIKES.tail.cooldown);
    expect(s.state.biteWait).toBe(0);
    expect(s.state.attackStep).toBe(0);
    expect(step(s.state,back,0,s.wait-100).outcome).toBe('none');
  });
  it('allows dodge at impact and rejects blocked impacts and death', () => {
    const s=step(initial);
    expect(step(s.state,front,1,0,16,16).outcome).toBe('dodge');
    const blocked=stepEnemyStrike(s.state,def,front,front,0,0,1,16,[],undefined,()=>false);
    expect(blocked.outcome).toBe('miss');
    expect(step({...s.state,health:{current:0,max:30}},front,1).outcome).toBe('none');
  });
  it('uses the same attack for single and population combat paths', () => {
    const character=createInitialGameState('player.test','旅人').character;
    for(const map of [{...fixedPrimitiveMap,obstacles:[]},{...fixedPrimitiveMap,obstacles:[],enemies:[def]}]){
      const start=startCombat(character,map);
      const tailReady={...initial,attackStep:3};
      let s:CombatState={...start,position:back,enemy:tailReady,population:start.population?.map(e=>({...e,state:tailReady}))};
      const run=()=>stepCombat(s,character,new Set(),new Set(),100,map);
      s=run();
      expect(s.enemy.strike?.kind).toBe('tail');
      for(let i=0;i<8;i++)s=run();
      expect(s.health.current).toBe(character.stats.health-Math.max(1,2*def.attack-character.stats.defense));
      expect(run().health.current).toBe(s.health.current);
    }
  });
});


describe('playable rear attack window',()=>{
 it('retains orientation during shared cooldown even when a circling player is outside the stop radius',()=>{
  const rear44={x:origin.x-44,y:origin.y};
  let s=step({...initial,attackStep:3},front,0,1200);
  for(let i=0;i<11;i++){
   s=step(s.state,rear44,0,1100-i*100);
   expect(s.state.position).toEqual(origin);
   expect(s.state.facing).toEqual(east);
   expect(s.outcome).toBe('none');
  }
  s=step(s.state,rear44,0,0);
  expect(s.outcome).toBe('start-tail');
  expect(s.state.strike?.facing).toEqual(east);
 });
 it('continues chasing outside the melee radius rather than freezing',()=>{
  const far={x:origin.x-70,y:origin.y};
  const s=step(initial,far,0,900);
  expect(s.state.position.x).toBeLessThan(origin.x);
  expect(s.state.facing).toEqual({x:-1,y:0});
 });
});


describe('fixed attack cadence',()=>{
 it('performs three bites and one slower double-power tail even for a stationary frontal player',()=>{
  let s=step(initial);
  const starts:string[]=[],impacts:string[]=[];
  for(let i=0;i<160&&starts.length<5;i++){
   if(s.outcome==='start-bite'||s.outcome==='start-tail')starts.push(s.outcome);
   if(s.outcome==='hit')impacts.push(s.state.strike!.kind);
   s=step(s.state,front,s.windup,Math.max(0,s.wait-100));
  }
  expect(starts).toEqual(['start-bite','start-bite','start-bite','start-tail','start-bite']);
  expect(impacts.slice(0,4)).toEqual(['bite','bite','bite','tail']);
  expect(RAPTOR_STRIKES.tail.windup).toBeGreaterThan(RAPTOR_STRIKES.bite.windup);
  expect(RAPTOR_STRIKES.tail.multiplier).toBe(2);
 });
 it('counts a missed resolved bite but resets on disengagement',()=>{
  let s=step(initial);
  for(let i=0;i<5;i++)s=step(s.state,back,s.windup,s.wait);
  expect(s.outcome).toBe('miss');expect(s.state.attackStep).toBe(1);
  const start=step({...initial,attackStep:3},front);
  const escaped=step(start.state,{x:100,y:300},start.windup);
  expect(escaped.state.attackStep).toBe(0);expect(escaped.windup).toBe(0);
 });
});


describe('raptor recoil',()=>{
 it('moves away from the attacker smoothly, stays within 12 units, and holds reaction for 420 ms',()=>{
  let s=beginRaptorHurt(initial,front);
  expect(s.hurtDirection).toEqual({x:-1,y:0});
  expect(s.hurtLeft).toBe(420);
  for(let i=0;i<4;i++)s=step(s,front,0,0,100).state;
  expect(s.position.x).toBeCloseTo(origin.x-RAPTOR_RECOIL_DISTANCE);
  expect(s.hurtLeft).toBe(20);
  expect(recoilTravel(RAPTOR_HURT_MS,0)).toBeCloseTo(12);
 });
 it('does not cancel a committed attack and is blocked by an obstacle',()=>{
  const active=step(initial);
  const hurt=beginRaptorHurt(active.state,front);
  const s=step(hurt,front,active.windup,0,100);
  expect(s.windup).toBe(400);
  expect(s.state.strike?.kind).toBe('bite');
  const blocked=stepEnemyStrike(hurt,def,front,front,0,0,active.windup,100,[{x:origin.x-30,y:origin.y,radius:12}],undefined,()=>true);
  expect(blocked.state.position.x).toBeGreaterThanOrEqual(origin.x-12);
 });
});


describe('targeted tail strikes',()=>{
 it('locks the target side for all eight directions, and rejects the opposite side',()=>{
  for(let i=0;i<8;i++){
   const theta=i*Math.PI/4,p={x:origin.x+38*Math.cos(theta),y:origin.y+38*Math.sin(theta)};
   let s=step({...initial,attackStep:3},p);
   expect(s.outcome).toBe('start-tail');
   const aim=s.state.strike!.tailAim!;
   expect(aim).toEqual(quantizedTailAim(origin,p));
   expect(inAimedTailSector(origin,aim,p)).toBe(true);
   const opposite={x:2*origin.x-p.x,y:2*origin.y-p.y};
   expect(inAimedTailSector(origin,aim,opposite)).toBe(false);
   for(let j=0;j<8;j++)s=step(s.state,opposite,s.windup,s.wait);
   expect(s.outcome).toBe('miss');
   expect(s.state.strike?.tailAim).toEqual(aim);
  }
 });
});
