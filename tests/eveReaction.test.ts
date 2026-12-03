import {describe,it,expect} from 'vitest';
import {initialEveReaction,stepEveReaction,eveEmotionPriority,eveReactionExpression,eveTapHit} from '../src/game/eve/reaction';
describe('EVE click emotions',()=>{
 it('reacts happily, then confused, then annoyed and returns to idle',()=>{
  let state=stepEveReaction(initialEveReaction(),16,1,false);
  expect(eveReactionExpression(state)).toBe('happy');
  state=stepEveReaction(state,16,2,false);expect(eveReactionExpression(state)).toBe('confused');
  state=stepEveReaction(state,16,2,false);expect(eveReactionExpression(state)).toBe('annoyed');
  for(let i=0;i<19;i++)state=stepEveReaction(state,100,0,false);
  expect(eveReactionExpression(state)).toBeUndefined();
  for(let i=0;i<20;i++)state=stepEveReaction(state,100,0,false);
  expect(eveReactionExpression(stepEveReaction(state,16,1,false))).toBe('happy');
 });
 it('puts danger above scan above interaction and ignores new taps in danger',()=>{
  const s=stepEveReaction(initialEveReaction(),16,1,false);
  expect(eveEmotionPriority(true,'scan',s)).toEqual({functionState:'alert'});
  expect(eveEmotionPriority(false,'scan',s)).toEqual({functionState:'scan'});
  expect(eveEmotionPriority(false,'none',s)).toEqual({functionState:'interact',expression:'happy'});
  expect(stepEveReaction(s,16,5,true).taps).toBe(1);
 });
 it('uses a finite canvas-space hit region with aspect-correct radius',()=>{
  const p={x:'.45',y:'.5',r:'.02'};
  expect(eveTapHit(p,{x:.45,y:.5},.5625)).toBe(true);
  expect(eveTapHit(p,{x:.46,y:.505},.5625)).toBe(true);
  expect(eveTapHit(p,{x:.45,y:.53},.5625)).toBe(false);
  expect(eveTapHit({}, {x:0,y:0},.5625)).toBe(false);
 });
});
