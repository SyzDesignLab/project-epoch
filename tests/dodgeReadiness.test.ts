import {describe,it,expect} from 'vitest';
import {dodgeReady} from '../src/game/systems/combat';
describe('dodge readiness',()=>{
 it('is dark during cooldown or active dodge and ready only when both have ended',()=>{
  expect(dodgeReady({dodgeWait:1500,dodgeLeft:200})).toBe(false);
  expect(dodgeReady({dodgeWait:1,dodgeLeft:0})).toBe(false);
  expect(dodgeReady({dodgeWait:0,dodgeLeft:1})).toBe(false);
  expect(dodgeReady({dodgeWait:0,dodgeLeft:0})).toBe(true);
 });
});
