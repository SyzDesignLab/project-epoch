import {describe,it,expect} from 'vitest';
import {creatureHudAnchors} from '../src/game/entities/creaturePresentation';
import {enemyFramePosition} from '../src/game/systems/hud';
import {gaitOffsets,gaitRegionWeights,gaitPixelChanges,raptorGaitFrame,RAPTOR_GAIT} from '../src/game/entities/raptorGait';
describe('raptor anatomical overlays and gait',()=>{
 it('centers on the body above the simulation anchor, mirrors horizontal anatomy and places the card over the head',()=>{
  const p={x:400,y:225};
  const a=creatureHudAnchors(p,17,true),b=creatureHudAnchors(p,17,true,true);
  expect(a.lock.y).toBeLessThan(p.y);expect(a.card.y).toBeLessThan(a.lock.y);
  expect(a.lock.x+b.lock.x).toBeCloseTo(p.x*2);expect(a.lock.y).toBe(b.lock.y);
  expect(a.card.x).toBe(a.lock.x);
  const shifted=creatureHudAnchors({x:401,y:228},17,true);
  expect(shifted.lock.x-a.lock.x).toBeCloseTo(1);expect(shifted.card.y-a.card.y).toBeCloseTo(3);
  expect(creatureHudAnchors(p,17,false).lock).toEqual(p);
 });
 it('projects both anatomical anchors when a creature walks or a stationary creature is viewed by a moving camera',()=>{
  const p={x:400,y:225},origin={x:80,y:40};
  const project=(point:typeof p,camera:typeof origin)=>{
   const a=creatureHudAnchors(point,17,true);
   return [enemyFramePosition(a.lock,camera),enemyFramePosition(a.card,camera)];
  };
  const a=project(p,origin),b=project({x:408,y:241},origin),c=project(p,{x:88,y:56});
  for(let i=0;i<a.length;i++){
   expect(parseFloat(b[i]!.x)-parseFloat(a[i]!.x)).toBeCloseTo(1);
   expect(parseFloat(b[i]!.y)-parseFloat(a[i]!.y)).toBeCloseTo(2);
   expect(parseFloat(c[i]!.x)-parseFloat(a[i]!.x)).toBeCloseTo(-1);
   expect(parseFloat(c[i]!.y)-parseFloat(a[i]!.y)).toBeCloseTo(-2);
  }
 });
 it('cycles 32 poses by actual distance and retains the previous chase stride',()=>{
  expect(raptorGaitFrame(0)).toBe(0);expect(raptorGaitFrame(18)).toBe(16);
  expect(raptorGaitFrame(36)).toBe(0);expect(raptorGaitFrame(24,true)).toBe(16);
  expect(raptorGaitFrame(NaN)).toBe(0);
  expect(new Set(Array.from({length:32},(_,i)=>raptorGaitFrame((i+.5)*RAPTOR_GAIT.stride/32))).size).toBe(32);
 });
 it('moves independent anatomy in a periodic gait',()=>{
  const a=gaitOffsets(0),b=gaitOffsets(.25),c=gaitOffsets(.5),end=gaitOffsets(1);
  expect(a.foreX).not.toBeCloseTo(c.foreX);expect(a.tailX).not.toBeCloseTo(b.tailX);
  expect(a.foreX*a.farForeX).toBeLessThan(0);
  expect(a.foreY*a.farForeY).toBeLessThan(0);
  const poses=Array.from({length:32},(_,i)=>gaitOffsets(i/32));
  expect(Math.max(...poses.map(p=>p.foreX))-Math.min(...poses.map(p=>p.foreX))).toBeGreaterThan(20);
  expect(Math.max(...poses.map(p=>p.tailX))-Math.min(...poses.map(p=>p.tailX))).toBeGreaterThan(23);
  expect(a.headY).not.toBeCloseTo(b.headY);expect(a.torsoY).not.toBeCloseTo(b.torsoY);
  for(const key of Object.keys(a) as (keyof typeof a)[])expect(end[key]).toBeCloseTo(a[key]);
 });
 it('localizes the two arms independently, tapers the tail at its root and fixes the soles',()=>{
  const near=gaitRegionWeights(74,150),far=gaitRegionWeights(32,145),tip=gaitRegionWeights(160,30),root=gaitRegionWeights(103,113);
  expect(near[2]).toBeGreaterThan(near[3]);expect(far[3]).toBeGreaterThan(far[2]);
  expect(tip[4]).toBeGreaterThan(.9);expect(root[4]).toBeLessThan(.02);
  expect(gaitRegionWeights(76,186)).toEqual([0,0,0,0,0]);
 });
 it('counts rendered changes by actual pixels rather than frame count',()=>{
  const size=192,a=new Uint8ClampedArray(size*size*4),b=a.slice();
  for(const [x,y] of [[40,70],[75,147],[32,140],[150,45]] as const)b[(y*size+x)*4+3]=255;
  expect(gaitPixelChanges(a,b,size)).toEqual({head:1,nearFore:1,farFore:1,tail:1});
  expect(gaitPixelChanges(a,a,size)).toEqual({head:0,nearFore:0,farFore:0,tail:0});
 });
});
