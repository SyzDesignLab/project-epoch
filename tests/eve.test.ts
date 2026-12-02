import {describe,it,expect} from 'vitest';
import {eveTarget,initialEvePose,stepEve,eveScanProgress,eveScanPhase,eveScanRadius,EVE_SCAN_DURATION} from '../src/game/systems/eve';
const bounds={width:3600,height:3600,circle:{center:{x:1800,y:1800},radius:1800}};
describe('EVE render-only companion',()=>{
 it('keeps an offset and follows smoothly, catching up without teleporting ordinary steps',()=>{
  const p={x:1800,y:1800},facing={x:1,y:0};
  const pose=initialEvePose(p,facing,bounds);
  expect(Math.hypot(pose.position.x-p.x,pose.position.y-p.y)).toBeGreaterThan(25);
  const target=eveTarget({x:1840,y:1800},facing,bounds);
  const next=stepEve(pose,{x:1840,y:1800},facing,16,bounds);
  expect(next.position.x).toBeGreaterThan(pose.position.x);expect(next.position.x).toBeLessThan(target.x);
  expect(stepEve(next,{x:2200,y:1800},facing,16,bounds).position).toEqual(eveTarget({x:2200,y:1800},facing,bounds));
 });
 it('keeps the companion within world bounds',()=>{
  const p=eveTarget({x:3590,y:1800},{x:0,y:1},bounds);
  expect(Math.hypot(p.x-1800,p.y-1800)).toBeLessThanOrEqual(1786.000001);
 });
 it('advances through a finite scan with a world-covering reveal',()=>{
  expect(eveScanPhase(0)).toBe('deploy');expect(eveScanPhase(.5)).toBe('scan');expect(eveScanPhase(1)).toBe('complete');
  expect(eveScanProgress(-1)).toBe(0);expect(eveScanProgress(EVE_SCAN_DURATION+500)).toBe(1);
  expect(eveScanRadius(0,bounds)).toBe(0);
  expect(eveScanRadius(1,bounds)).toBeCloseTo(Math.hypot(3600,3600));
 });
});
