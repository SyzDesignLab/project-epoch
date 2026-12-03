import {describe,it,expect} from 'vitest';
import {RAPTOR_ATLAS,raptorFrame,raptorMirror,raptorPhase,isRaptor} from '../src/game/entities/raptorAtlas';
import {initialCreatureVisual,advanceCreatureVisual} from '../src/game/entities/creatureMotion';
describe('raptor painted frames',()=>{
 it('uses the actual 16-frame sheet and foot baseline',()=>{
  expect(RAPTOR_ATLAS.frameSize).toBe(192);expect(RAPTOR_ATLAS.frames).toBe(16);
  expect(raptorFrame(initialCreatureVisual())).toBe(0);
  expect(raptorFrame({...initialCreatureVisual(),elapsed:3900})).toBe(3);
  expect(raptorFrame({...initialCreatureVisual(),motion:'look',elapsed:900})).toBe(15);
 });
 it('selects walking frames from actual travel rather than wall time',()=>{
  const state={...initialCreatureVisual(),motion:'walk' as const,distance:24};
  expect(raptorFrame(state)).toBe(8);
  expect(raptorFrame({...state,elapsed:5000})).toBe(8);
  expect(raptorFrame({...state,distance:48})).toBe(4);
  expect(advanceCreatureVisual(initialCreatureVisual(),{x:0,y:0},{x:0,y:0},'patrol',16,true).motion).toBe('look');
 });
 it('uses only the available view and its mirror, not rotation; vertical travel retains side',()=>{
  expect(raptorMirror('NE',false)).toBe(true);expect(raptorMirror('NW',true)).toBe(false);
  expect(raptorMirror('N',true)).toBe(true);expect(raptorMirror('S',false)).toBe(false);
  expect(raptorPhase('enemy.raptor_1')).not.toBe(raptorPhase('enemy.raptor_2'));
  expect(isRaptor('enemy.primitive_raptor')).toBe(true);expect(isRaptor('enemy.raptor_1')).toBe(true);expect(isRaptor('enemy.other')).toBe(false);
 });
});
