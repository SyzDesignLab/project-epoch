import {describe,it,expect} from 'vitest';
import {creatureHudAnchors} from '../src/game/entities/creaturePresentation';
import {gaitOffsets,raptorGaitFrame,RAPTOR_GAIT} from '../src/game/entities/raptorGait';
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
 it('cycles 32 poses by actual distance and retains the previous chase stride',()=>{
  expect(raptorGaitFrame(0)).toBe(0);expect(raptorGaitFrame(18)).toBe(16);
  expect(raptorGaitFrame(36)).toBe(0);expect(raptorGaitFrame(24,true)).toBe(16);
  expect(raptorGaitFrame(NaN)).toBe(0);
  expect(new Set(Array.from({length:32},(_,i)=>raptorGaitFrame((i+.5)*RAPTOR_GAIT.stride/32))).size).toBe(32);
 });
 it('moves independent anatomy in a periodic gait',()=>{
  const a=gaitOffsets(0),b=gaitOffsets(.25),c=gaitOffsets(.5),end=gaitOffsets(1);
  expect(a.foreX).not.toBeCloseTo(c.foreX);expect(a.tailX).not.toBeCloseTo(b.tailX);
  expect(a.headY).not.toBeCloseTo(b.headY);expect(a.torsoY).not.toBeCloseTo(b.torsoY);
  for(const key of Object.keys(a) as (keyof typeof a)[])expect(end[key]).toBeCloseTo(a[key]);
 });
});
