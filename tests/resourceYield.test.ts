import {describe,it,expect} from 'vitest';
import {resourceYield} from '../src/game/maps/resourceYield';
import {generateCircularMap} from '../src/game/maps/primitiveMap';
import {collectNode,startExpedition,expeditionLoot} from '../src/game/systems/expedition';
describe('seeded hidden resource quantities',()=>{
 it('covers the inclusive range without rerolling identical seeds and indexes',()=>{
  for(const cap of [1,2,3,4,5]){
   const values=Array.from({length:512},(_,seed)=>resourceYield(seed,7,cap));
   expect(new Set(values).size).toBe(cap);
   expect(values.every(n=>Number.isInteger(n)&&n>=1&&n<=cap)).toBe(true);
   expect(resourceYield(42,7,cap)).toBe(resourceYield(42,7,cap));
  }
  expect(()=>resourceYield(42,0,0)).toThrow();
 });
 it('awards precisely the generated amount without a new roll or duplicate collection',()=>{
  const map=generateCircularMap(42),node=map.resources[0]!;
  const run=collectNode(startExpedition('player.test',map),node.id,node);
  expect(expeditionLoot(run)).toEqual([{id:node.itemId,quantity:node.quantity}]);
  expect(()=>collectNode(run,node.id,node)).toThrow();
 });
});
