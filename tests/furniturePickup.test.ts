import {describe,it,expect} from 'vitest';
import {FURNITURE_HOLD_MS,exceedsHoldTolerance,pickupAnchor,canDropFurniture} from '../src/features/shop/logic/pickup';
import {validLayout} from '../src/core/decoration/layout';
import {createInitialGameState} from '../src/core/model/gameState';
import {gameCatalog} from '../src/data/catalog';
import {claimShopStarter,placeDecoration,moveDecoration} from '../src/core/decoration/operations';
describe('furniture pickup geometry',()=>{
 it('uses 450ms hold and cancels early movement beyond ten pixels',()=>{
  expect(FURNITURE_HOLD_MS).toBe(450);
  expect(exceedsHoldTolerance(6,8,0,0)).toBe(false);
  expect(exceedsHoldTolerance(6,9,0,0)).toBe(true);
 });
 it('preserves grabbed cell offset and rotation; outside target is invalid',()=>{
  expect(pickupAnchor({x:5,y:2},{x:1,y:0},180)).toEqual({x:4,y:2,rotation:180});
  expect(pickupAnchor(null,{x:1,y:0},90)).toEqual({x:-1,y:-1,rotation:90});
 });
 it('moves only on commit and preserves instance, rejects invalid target',()=>{
  let n=0;const s=claimShopStarter(createInitialGameState('player.test','旅人'),gameCatalog,()=>`instance.pickup_${++n}`);
  const item=s.inventory[0]!;
  const placed=placeDecoration(s,gameCatalog,item.id,{x:0,y:0,rotation:0});
  const position=pickupAnchor({x:5,y:2},{x:1,y:0},0);
  expect(placed.shopLayout?.[0]?.x).toBe(0);
  expect(validLayout([{item,...position}],gameCatalog)).toBe(true);
  expect(moveDecoration(placed,gameCatalog,item.id,position).shopLayout).toEqual([{item,x:4,y:2,rotation:0}]);
  expect(()=>moveDecoration(placed,gameCatalog,item.id,pickupAnchor(null,{x:0,y:0},0))).toThrow();
 });
});

describe('automatic drop validation',()=>{
 it('accepts own footprint and final legal anchor without needing a selected UI position',()=>{
  let n=0;const s=claimShopStarter(createInitialGameState('player.test','旅人'),gameCatalog,()=>`instance.drop_${++n}`);
  const item=s.inventory[0]!,placed=placeDecoration(s,gameCatalog,item.id,{x:0,y:0,rotation:0});
  expect(canDropFurniture(placed.shopLayout!,gameCatalog,item.id,{x:1,y:0,rotation:0})).toBe(true);
  expect(canDropFurniture(placed.shopLayout!,gameCatalog,item.id,{x:5,y:2,rotation:90})).toBe(true);
  expect(canDropFurniture(placed.shopLayout!,gameCatalog,'instance.missing',{x:0,y:0,rotation:0})).toBe(false);
 });
 it('rejects overlap, entrance, outside and keeps original layout',()=>{
  let n=0;const s=claimShopStarter(createInitialGameState('player.test','旅人'),gameCatalog,()=>`instance.drop_${++n}`);
  const table=s.inventory[0]!,stool=s.inventory[1]!;
  const placed=placeDecoration(placeDecoration(s,gameCatalog,table.id,{x:0,y:0,rotation:0}),gameCatalog,stool.id,{x:3,y:1,rotation:0});
  for(const pos of [{x:2,y:1,rotation:0},{x:3,y:5,rotation:0},{x:7,y:0,rotation:0},{x:-1,y:-1,rotation:0}] as const)expect(canDropFurniture(placed.shopLayout!,gameCatalog,table.id,pos)).toBe(false);
  expect(placed.shopLayout?.[0]).toEqual({item:table,x:0,y:0,rotation:0});
 });
});
