import {describe,it,expect} from 'vitest';
import {advanceEveAnimation,initialEveAnimation,type EveInput} from '../src/game/eve/animation';
import {allEveLayers,EVE_WHITE} from '../src/game/eve/skin';
const idle:EveInput={motion:'idle',functionState:'none',direction:0,speed:0};
describe('layered EVE animation',()=>{
 it('keeps independent movement and functional state',()=>{
  const a=advanceEveAnimation(initialEveAnimation(),{...idle,motion:'boost',functionState:'alert',direction:1,speed:1,danger:'attack'},100);
  expect(a.motion).toBe('boost');expect(a.expression).toBe('alert');expect(a.gaze).toBeGreaterThan(a.tilt);expect(a.tilt).toBeGreaterThan(a.ringTilt);
 });
 it('sleeps and wakes smoothly, while an active scan overrides sleep',()=>{
  let a=initialEveAnimation();
  for(let i=0;i<30;i++)a=advanceEveAnimation(a,{...idle,motion:'sleep'},100);
  expect(a.sleep).toBeGreaterThan(.95);expect(a.energy).toBeLessThan(.3);
  const b=advanceEveAnimation(a,{...idle,motion:'sleep',functionState:'scan',scanProgress:.5},100);
  expect(b.sleep).toBeLessThan(a.sleep);expect(b.deploy).toBeGreaterThan(0);expect(b.expression).toBe('scan');
 });
 it('uses elapsed time, clamps invalid deltas and exposes independent visual layers',()=>{
  const a=initialEveAnimation(),b=advanceEveAnimation(a,idle,NaN);
  expect(b.time).toBe(0);expect(advanceEveAnimation(a,idle,5000).time).toBe(.1);
  expect(Object.keys(allEveLayers())).toHaveLength(13);expect(EVE_WHITE.resolution).toBe(256);
 });
});
