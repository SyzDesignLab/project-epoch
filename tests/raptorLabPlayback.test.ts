import {describe,it,expect} from 'vitest';
import {advanceLabElapsed,labFrameIndex,labTailFrame} from '../src/game/entities/raptorLabPlayback';
import {tailAimRow} from '../src/game/entities/raptorTailSweep';

describe('raptor lab exact frame controls',()=>{
 it('selects all twelve real tail atlas frames exactly in every logical direction',()=>{
  for(let direction=0;direction<8;direction++){
   const aim={x:Math.cos(direction*Math.PI/4),y:Math.sin(direction*Math.PI/4)};
   expect(Array.from({length:12},(_,i)=>labTailFrame(aim,i))).toEqual(Array.from({length:12},(_,i)=>tailAimRow(aim)*12+i));
  }
 });
 it('steps one frame from fractional playback, pauses, and wraps in both directions',()=>{
  let t=advanceLabElapsed(124.99,0,1,12,true);
  expect(labFrameIndex(t,12,true)).toBe(1);
  expect(advanceLabElapsed(t,0,0,12,true)).toBe(t);
  for(let i=2;i<12;i++){t=advanceLabElapsed(t,0,1,12,true);expect(labFrameIndex(t,12,true)).toBe(i);}
  expect(advanceLabElapsed(t,0,1,12,true)).toBe(0);
  expect(advanceLabElapsed(0,0,-1,12,true)).toBe(1375);
 });
 it('clamps non-loop playback and allows stepping backwards from the end',()=>{
  const end=advanceLabElapsed(1370,10000,0,12,false);
  expect(end).toBe(1375);
  expect(advanceLabElapsed(end,0,1,12,false)).toBe(end);
  expect(advanceLabElapsed(end,0,-1,12,false)).toBe(1250);
  expect(advanceLabElapsed(0,0,-1,12,false)).toBe(0);
 });
});
