import {describe,it,expect} from 'vitest';
import {FURNITURE_HOLD_MS,exceedsHoldTolerance,pickupAnchor} from '../src/features/shop/logic/pickup';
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
 it('only moves on explicit confirmation and preserves instance, rejects invalid target',()=>{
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
