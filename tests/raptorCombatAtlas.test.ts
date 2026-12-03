import {describe,it,expect} from 'vitest';
import {raptorCombatPose} from '../src/game/entities/raptorCombatAtlas';
import {initialCreatureVisual} from '../src/game/entities/creatureMotion';
import {spawnEnemy} from '../src/game/systems/enemyAI';
import {primitiveEnemy} from '../src/data/enemies';
import {RAPTOR_STRIKES} from '../src/game/systems/raptorCombat';
import type {RaptorAttackKind} from '../src/game/systems/raptorCombat';

const base={...spawnEnemy(primitiveEnemy),mode:'chase' as const};
const idle=initialCreatureVisual();
const strike=(kind:RaptorAttackKind,recoveryLeft=0)=>({kind,facing:{x:-1,y:1},recoveryLeft});
describe('A07–A10 battle atlas state timing',()=>{
 it('runs through four poses by movement distance and never uses run for idle',()=>{
  expect([0,12,24,36,48].map(distance=>raptorCombatPose(base,0,{...idle,motion:'chase',distance})?.frame)).toEqual([0,1,2,3,0]);
  expect(raptorCombatPose(base,0,idle)).toBeUndefined();
 });
 it('synchronizes impact and recovery with authoritative bite/tail timing',()=>{
  for(const kind of ['bite','tail'] as const){
   const spec=RAPTOR_STRIKES[kind],offset=kind==='bite'?4:8;
   const active={...base,strike:strike(kind)};
   expect(raptorCombatPose(active,spec.windup,idle)).toEqual({motion:kind,frame:offset});
   expect(raptorCombatPose(active,1,idle)?.frame).toBe(offset+1);
   expect(raptorCombatPose({...active,strike:strike(kind,spec.recovery)},0,idle)?.frame).toBe(offset+2);
   expect(raptorCombatPose({...active,strike:strike(kind,1)},0,idle)?.frame).toBe(offset+3);
  }
 });
 it('shows brief hurt poses but never overrides a committed attack, warning or death',()=>{
  expect(raptorCombatPose({...base,hurtLeft:180},0,idle)?.frame).toBe(12);
  expect(raptorCombatPose({...base,hurtLeft:1},0,idle)?.frame).toBe(15);
  expect(raptorCombatPose({...base,hurtLeft:120,strike:strike('tail')},400,idle)?.motion).toBe('tail');
  expect(raptorCombatPose({...base,hurtLeft:120,alertLeft:800},0,idle)).toBeUndefined();
  expect(raptorCombatPose({...base,hurtLeft:120,mode:'defeated'},0,idle)).toBeUndefined();
 });
});
