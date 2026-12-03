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


import {combatComponents,packCombatComponent,LANDSCAPE_COMBAT_ORDER} from '../src/game/entities/raptorCombatLayout';
describe('landscape combat atlas registration',()=>{
 it('maps actual source rows and holds the single hurt pose without inventing frames',()=>{
  expect(LANDSCAPE_COMBAT_ORDER.slice(0,4)).toEqual([4,5,6,7]);
  expect(LANDSCAPE_COMBAT_ORDER.slice(4,8)).toEqual([8,9,10,11]);
  expect(LANDSCAPE_COMBAT_ORDER.slice(8,12)).toEqual([12,13,14,3]);
  expect(LANDSCAPE_COMBAT_ORDER.slice(12)).toEqual([15,15,15,15]);
 });
 it('separates sixteen components even when one crosses a nominal cell boundary',()=>{
  const w=160,h=112,d=new Uint8ClampedArray(w*h*4);
  for(let i=0;i<16;i++)for(let y=0;y<12;y++)for(let x=0;x<20;x++){
   const px=i%4*40+(i===0?24:7)+x,py=Math.floor(i/4)*28+5+y;
   d[(py*w+px)*4]=137;d[(py*w+px)*4+3]=255;
  }
  const r=combatComponents(d,w,h);expect(r?.parts.length).toBe(16);
  const p=r!.parts[0]!;
  expect(p.right).toBe(43);
  const packed=packCombatComponent(d,w,h,r!.labels,p,64);
  expect(packed).toBeDefined();
  expect(packed!.filter((v,i)=>i%4===3&&v===255).length).toBe(240);
  expect(packCombatComponent(d,w,h,r!.labels,p,16)).toBeUndefined();
 });
});
