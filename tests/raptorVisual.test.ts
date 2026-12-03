import {describe,it,expect} from 'vitest';
import {RAPTOR_DIRECTIONS,raptorDirection,raptorFrame,initialRaptorVisual,advanceRaptorVisual,RAPTOR_ART} from '../src/game/creatures/raptorArt';
import {primitiveEnemy} from '../src/data/enemies';
import {spawnEnemy,tickEnemy} from '../src/game/systems/enemyAI';
describe('raptor sprite atlas',()=>{
 it('maps eight movement directions without rotating art and uses correct mirrored views',()=>{
  RAPTOR_DIRECTIONS.forEach((dir,i)=>{const a=i*Math.PI/4;expect(raptorDirection({x:Math.cos(a),y:Math.sin(a)},'S')).toBe(dir);});
  expect(raptorFrame('E',1)).toEqual({frame:7,flip:true});expect(raptorFrame('W',1)).toEqual({frame:7,flip:false});
  expect(raptorFrame('NE',2)).toEqual({frame:11,flip:false});expect(raptorFrame('NW',2)).toEqual({frame:11,flip:true});
  expect(RAPTOR_ART.columns*RAPTOR_ART.rows).toBe(40);
  expect(raptorDirection({x:0,y:0},'NW')).toBe('NW');
  expect(raptorDirection({x:1,y:.45},'E')).toBe('E');
 });
 it('advances feet by traveled distance and keeps last direction while stationary',()=>{
  let s=initialRaptorVisual(123);
  s=advanceRaptorVisual(s,{x:1,y:0},16,'patrol');expect(s.motion).toBe('walk');expect(s.frame).toBe(7);expect(s.flip).toBe(true);
  s=advanceRaptorVisual(s,{x:8,y:0},16,'patrol');expect(s.frame).toBe(2);
  s=advanceRaptorVisual(s,{x:0,y:0},16,'patrol');expect(s.motion).toBe('idle');expect(s.direction).toBe('E');
  for(let i=0;i<5;i++)s=advanceRaptorVisual(s,{x:0,y:0},100,'patrol',1000);
  expect(s.motion).toBe('observe');expect(s.direction).toBe('E');expect(s.frame).toBeGreaterThanOrEqual(25);
 });
 it('pauses a patrol for observation but immediately detects a nearby player',()=>{
  const state={...spawnEnemy(primitiveEnemy),observeLeft:900};
  const waiting=tickEnemy(state,primitiveEnemy,{x:100,y:300},100);
  expect(waiting.position).toEqual(state.position);expect(waiting.observeLeft).toBe(800);
  const chase=tickEnemy(waiting,primitiveEnemy,{x:575,y:180},100);
  expect(chase.mode).toBe('chase');expect(chase.observeLeft).toBe(0);
 });
});
