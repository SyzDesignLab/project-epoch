import {backpackCapacity} from '../src/core/model/backpack';
import {encodeSave,decodeSave} from '../src/core/save/codec';
import {expeditionStacks,shortcutStackQuantity,occupiedBackpackSlots,remainingBackpackQuantity,remainingNodeQuantity,recordPopulationVictories,lootDelta} from '../src/game/systems/expedition';
import { describe,it,expect } from 'vitest';
import { createInitialGameState } from '../src/core/model/gameState';
import { gameCatalog } from '../src/data/catalog';
import { primitiveResources } from '../src/data/resourceNodes';
import { emptyMastery } from '../src/core/progression/mastery';
import { startExpedition,collectNode,recordVictory,expeditionLoot,settlementLines,settleExpedition } from '../src/game/systems/expedition';
import type { ItemInstanceId } from '../src/core/model/ids';

const base=createInitialGameState('player.test','旅人');
const node=primitiveResources[0]!;
const fresh=()=>startExpedition(base.character.id);
const ids=()=>{let n=0;return ():ItemInstanceId=>`instance.test_${++n}`;};
describe('expedition settlement',()=>{
  it('collects only nearby nodes once, without writing inventory',()=>{
    const s=collectNode(fresh(),node.id,node);
    expect(expeditionLoot(s)).toEqual([{id:node.itemId,quantity:node.quantity}]);
    expect(()=>collectNode(s,node.id,node)).toThrow();
    expect(()=>collectNode(fresh(),node.id,{x:0,y:0})).toThrow();
    expect(base.inventory).toEqual([]);
  });
  it('records one enemy victory and grants its loot only once',()=>{
    const s=recordVictory(fresh());
    expect(recordVictory(s)).toBe(s);
    expect(expeditionLoot(s)).toEqual([{id:'item.dinosaur_meat',quantity:4},{id:'item.bone',quantity:2}]);
  });
  it('aggregates per item before rounding defeat retention',()=>{
    const nodes=primitiveResources.filter(n=>n.itemId===node.itemId);
    const s=nodes.reduce((e,n)=>collectNode(e,n.id,n),fresh());
    const quantity=nodes.reduce((sum,n)=>sum+n.quantity,0);
    expect(settlementLines(s,'defeated')).toEqual([{id:node.itemId,quantity,kept:Math.floor(quantity/2),lost:Math.ceil(quantity/2)}]);
  });
  it('withdraws all loot and mastery, heals, preserves prior inventory and flags',()=>{
    const prior={...base,character:{...base.character,stats:{...base.character.stats,health:2}},gatheredResourceIds:['resource.old'],inventory:[{id:'instance.old' as const,definitionId:'item.wood' as const,quantity:1,rarity:'common' as const,effects:[]}]};
    const s=recordVictory(collectNode(fresh(),node.id,node));
    const result=settleExpedition(prior,gameCatalog,s,'withdrawn',{...emptyMastery,dodge:3},ids());
    expect(result.character.stats.health).toBe(100);
    expect(result.character.mastery?.dodge).toBe(3);
    expect(result.gatheredResourceIds).toEqual(prior.gatheredResourceIds);
    expect(result.inventory.some(i=>i.id==='instance.old')).toBe(true);
    expect(result.inventory.reduce((n,i)=>n+i.quantity,0)).toBe(1+node.quantity+6);
    expect(prior.inventory[0]?.quantity).toBe(1);
  });
  it('defeat keeps floor half of each type and all mastery',()=>{
    const s=collectNode(recordVictory(fresh()),node.id,node);
    const result=settleExpedition(base,gameCatalog,s,'defeated',{...emptyMastery,running:5},ids());
    expect(result.character.mastery?.running).toBe(5);
    expect(result.inventory.reduce((n,i)=>n+i.quantity,0)).toBe(Math.floor(node.quantity/2)+3);
  });
  it('rejects another player and starts a fresh expedition independently',()=>{
    expect(()=>settleExpedition(base,gameCatalog,startExpedition('player.other'),'withdrawn',emptyMastery,ids())).toThrow();
    expect(fresh().gathered).toEqual([]);
  });
});

it('splits expedition stacks independently of warehouse capacity and never duplicates ledger quantity',()=>{
 const loot=[{id:'item.stone' as const,quantity:201},{id:'item.roasted_meat' as const,quantity:21}];
 expect(expeditionStacks(loot,gameCatalog).map(x=>x.quantity)).toEqual([99,99,3,20,1]);
 expect(shortcutStackQuantity('item.stone',loot,gameCatalog)).toBe(99);
 expect(shortcutStackQuantity('item.roasted_meat',loot,gameCatalog)).toBe(20);
 expect(shortcutStackQuantity(null,loot,gameCatalog)).toBe(0);
 expect(expeditionStacks(loot,gameCatalog).reduce((n,x)=>n+x.quantity,0)).toBe(222);
 expect(loot.map(x=>x.quantity)).toEqual([201,21]);
});

describe('limited expedition backpack',()=>{
 it('fills partial stacks before using new slots',()=>{
  const loot=[{id:'item.stone' as const,quantity:99*23+98}];
  expect(occupiedBackpackSlots(loot)).toBe(24);
  expect(remainingBackpackQuantity(loot,'item.stone',24)).toBe(1);
  expect(remainingBackpackQuantity(loot,'item.wood',24)).toBe(0);
 });
 it('leaves an uncollected part on the node and never duplicates it',()=>{
  const max=gameCatalog.items.get(node.itemId)!.maxStack;
  const s={...fresh(),loot:[{id:node.itemId,quantity:max*24-1}]};
  const next=collectNode(s,node.id,node);
  expect(lootDelta(s,next)).toEqual([{id:node.itemId,quantity:1}]);
  expect(next.gathered).not.toContain(node.id);
  expect(remainingNodeQuantity(next,node.id)).toBe(node.quantity-1);
  expect(collectNode(next,node.id,node)).toBe(next);
  expect(occupiedBackpackSlots(next.loot)).toBe(24);
 });
 it('does not credit overflow or reissue previously processed kills',()=>{
  const s={...fresh(),loot:[{id:'item.stone' as const,quantity:99*24}]};
  const next=recordPopulationVictories(s,2);
  expect(next.loot).toEqual(s.loot);
  expect(next.uncollectedLoot).toEqual([{id:'item.dinosaur_meat',quantity:8},{id:'item.bone',quantity:4}]);
  expect(recordPopulationVictories(next,2)).toBe(next);
  expect(settlementLines(next,'withdrawn')).toEqual([{id:'item.stone',quantity:99*24,kept:99*24,lost:0}]);
 });
 it('supports larger saved capacity presets without changing existing saves',()=>{
  expect(backpackCapacity()).toBe(24);
  const s={...base,character:{...base.character,backpackTier:'expanded' as const}};
  expect(decodeSave(encodeSave(s,gameCatalog,'2026-01-01T00:00:00.000Z'),gameCatalog)).toMatchObject({ok:true,envelope:{state:s}});
  expect(backpackCapacity(startExpedition(s.character.id,undefined,s.character.backpackTier).backpackTier)).toBe(36);
 });
});
