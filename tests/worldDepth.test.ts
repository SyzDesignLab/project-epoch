import {describe,it,expect} from 'vitest';
import {worldFootDepth} from '../src/game/systems/worldDepth';
describe('ground contact painter order',()=>{
 it('orders a plant between two creatures independently of the player',()=>{
  const plant=worldFootDepth(1200);
  expect(worldFootDepth(1180+17*.7)).toBeLessThan(plant);
  expect(worldFootDepth(1201+17*.7)).toBeGreaterThan(plant);
  expect(worldFootDepth(1200+17)).toBeGreaterThan(plant);
 });
 it('reserves the terrain and EVE layers across the complete map',()=>{
  expect(worldFootDepth(0)).toBeGreaterThan(2);
  expect(worldFootDepth(3600)).toBeLessThan(8);
  expect(worldFootDepth(3599)).toBeLessThan(worldFootDepth(3600));
  expect(worldFootDepth(NaN)).toBe(3);
 });
});
