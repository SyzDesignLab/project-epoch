import {describe,it,expect} from 'vitest';
import {initialEveInteraction,tapEve,tickEveInteraction,eveEmotion,eveHit,eveBodyHitArea,eveFeedbackGlyph,EVE_TAP_DURATION} from '../src/game/eve/interaction';
describe('EVE interaction',()=>{
 it('reacts to repeated taps and prioritizes danger and scanning',()=>{
  let s=initialEveInteraction();s=tapEve(s);expect(eveEmotion(s)).toEqual({functionState:'interact',expression:'happy'});
  s=tapEve(tapEve(s));expect(eveEmotion(s).expression).toBe('confused');
  s=tapEve(tapEve(s));expect(eveEmotion(s).expression).toBe('focus');
  expect(eveEmotion(s,'attack','scan')).toEqual({functionState:'alert'});
  expect(eveEmotion(s,undefined,'scan')).toEqual({functionState:'scan'});
  for(let i=0;i<27;i++)s=tickEveInteraction(s,100);
  expect(eveEmotion(s).functionState).toBe('none');
  for(let i=0;i<20;i++)s=tickEveInteraction(s,100);
  expect(tapEve(s).count).toBe(1);
 });
 it('acknowledges taps while preserving danger priority and clears the marker on expiry',()=>{
  let s=tapEve(initialEveInteraction());
  expect(s.remaining).toBe(EVE_TAP_DURATION);expect(eveFeedbackGlyph(s)).toBe('♥');
  expect(eveFeedbackGlyph(s,'attack')).toBe('!');
  s=tapEve(tapEve(s));expect(eveFeedbackGlyph(s)).toBe('?');
  s=tapEve(tapEve(s));expect(eveFeedbackGlyph(s)).toBe('…');
  for(let i=0;i<27;i++)s=tickEveInteraction(s,100);
  expect(eveFeedbackGlyph(s,'attack')).toBe('');
 });
 it('projects the visible body using the camera origin and rendered lift, excluding shadow and ring',()=>{
  const anchor={x:400,y:225},origin={x:0,y:0};
  const area=eveBodyHitArea(anchor,origin,0);
  const centerY=(225+(120-213)*42/256)/450;
  expect(eveHit(area,.5,centerY)).toBe(true);
  expect(eveHit(area,.5,225/450)).toBe(false);
  expect(eveHit(area,.5+14/800,centerY)).toBe(false);
  const shifted=eveBodyHitArea(anchor,{x:80,y:45},22);
  expect(eveHit(shifted,.4,centerY-.1+22*42/256/450)).toBe(true);
 });
 it('uses a bounded normalized hit ellipse',()=>{
  expect(eveHit('.5,.4,.04,.05',.5,.4)).toBe(true);
  expect(eveHit('.5,.4,.04,.05',.6,.4)).toBe(false);
  expect(eveHit(undefined,.5,.4)).toBe(false);
  expect(eveHit('0,0,0,0',0,0)).toBe(false);
  for(const malformed of ['.5,.4,.04','.5,.4,.04,.05,1',',.4,.04,.05','NaN,.4,.04,.05','.5,.4,-.04,.05','.5,.4,Infinity,.05'])expect(eveHit(malformed,.5,.4)).toBe(false);
  expect(eveHit('.5,.4,.04,.05',NaN,.4)).toBe(false);
 });
});
