import {describe,it,expect} from 'vitest';
import {creatureDirection,initialCreatureVisual,advanceCreatureVisual,CREATURE_DIRECTIONS} from '../src/game/entities/creatureMotion';
describe('creature visual direction',()=>{
 it('resolves eight directions and preserves direction on stop',()=>{
  for(let i=0;i<8;i++){const a=i*Math.PI/4;expect(creatureDirection('SW',Math.cos(a),Math.sin(a))).toBe(CREATURE_DIRECTIONS[i]);}
  expect(creatureDirection('NW',0,0)).toBe('NW');
 });
 it('tracks actual travel, preserves direction and prioritizes defeated',()=>{
  const p={x:0,y:0},q={x:4,y:0};
  const a=advanceCreatureVisual(initialCreatureVisual(),p,q,'patrol',16);
  expect(a.motion).toBe('walk');expect(a.distance).toBe(4);
  expect(advanceCreatureVisual(a,q,q,'patrol',16).direction).toBe('E');
  expect(advanceCreatureVisual(a,q,p,'defeated',16).motion).toBe('defeated');
 });
});
