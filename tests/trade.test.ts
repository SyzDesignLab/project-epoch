import {describe,it,expect} from 'vitest';
import {createInitialGameState} from '../src/core/model/gameState';
import {gameCatalog} from '../src/data/catalog';
import {addItems} from '../src/core/inventory/operations';
import {buyNpc,buyOffers,sellNpc,sellUnitPrice} from '../src/core/trade/operations';
import {encodeSave,decodeSave} from '../src/core/save/codec';
import {codexEntries} from '../src/core/codex/entries';
import type {ItemInstanceId} from '../src/core/model/ids';
const initial=createInitialGameState('player.test','旅人');
const ids=()=>{let n=0;return ():ItemInstanceId=>`instance.trade_${++n}`;};
describe('NPC trade',()=>{
 it('buys common material, deducts coins, persists stock and unlocks codex',()=>{
  const s={...initial,currency:100};
  const next=buyNpc(s,gameCatalog,'item.stone',3,ids());
  expect(next.currency).toBe(91);
  expect(next.inventory[0]).toMatchObject({definitionId:'item.stone',quantity:3,rarity:'common'});
  expect(buyOffers(next,gameCatalog).find(x=>x.id==='item.stone')?.remaining).toBe(27);
  expect(codexEntries(next,gameCatalog).find(x=>x.itemId==='item.stone')?.unlocked).toBe(true);
  expect(decodeSave(encodeSave(next,gameCatalog,'2026-01-01T00:00:00.000Z'),gameCatalog)).toMatchObject({ok:true,envelope:{state:next}});
  expect(s.inventory).toEqual([]);
 });
 it('rejects unaffordable, invalid quantity, unknown offer and blueprint',()=>{
  for(const n of [0,-1,1.5,31,NaN,100])expect(()=>buyNpc({...initial,currency:1000},gameCatalog,'item.stone',n,ids())).toThrow();
  expect(()=>buyNpc(initial,gameCatalog,'item.stone',1,ids())).toThrow();
  expect(()=>buyNpc({...initial,currency:100},gameCatalog,'item.blueprint_axe',1,ids())).toThrow();
 });
 it('does not reset finite stock or restock when selling',()=>{
  const gen=ids();const s=buyNpc({...initial,currency:200},gameCatalog,'item.stone',30,gen);
  const sold=sellNpc(s,gameCatalog,s.inventory[0]!.id,30);
  expect(sold.currency).toBe(170);expect(sold.inventory).toEqual([]);
  expect(buyOffers(sold,gameCatalog).find(x=>x.id==='item.stone')?.remaining).toBe(0);
  expect(()=>buyNpc(sold,gameCatalog,'item.stone',1,gen)).toThrow();
 });
 it('prices actual rarity, workmanship and effects separately',()=>{
  const item={id:'instance.axe' as const,definitionId:'item.stone_axe' as const,quantity:1,rarity:'common' as const,effects:[]};
  expect(sellUnitPrice({...item,workmanship:{grade:'rough',defect:'attack'}},gameCatalog)).toBe(6);
  expect(sellUnitPrice({...item,workmanship:{grade:'imperfect',defect:'attack'}},gameCatalog)).toBe(8);
  expect(sellUnitPrice({...item,workmanship:{grade:'flawless'}},gameCatalog)).toBe(10);
  expect(sellUnitPrice({...item,workmanship:{grade:'masterwork'}},gameCatalog)).toBe(12);
  expect(sellUnitPrice({...item,rarity:'rare',workmanship:{grade:'masterwork'},effects:[{kind:'attack',value:2}]},gameCatalog)).toBe(21);
 });
 it('sells only exact stack and retains discovery',()=>{
  const gen=ids();let s=addItems(initial,gameCatalog,{definitionId:'item.stone',quantity:5,rarity:'common',effects:[]},gen);
  s=addItems(s,gameCatalog,{definitionId:'item.stone',quantity:2,rarity:'rare',effects:[]},gen);
  const sold=sellNpc(s,gameCatalog,s.inventory[0]!.id,2);
  expect(sold.currency).toBe(4);expect(sold.inventory.map(x=>x.quantity)).toEqual([3,2]);
  expect(codexEntries(sold,gameCatalog).find(x=>x.itemId==='item.stone')?.unlocked).toBe(true);
  expect(()=>sellNpc(s,gameCatalog,s.inventory[0]!.id,6)).toThrow();
  expect(()=>sellNpc(s,gameCatalog,'instance.missing',1)).toThrow();
  expect(()=>sellNpc({...s,currency:Number.MAX_SAFE_INTEGER},gameCatalog,s.inventory[0]!.id,1)).toThrow();
 });
 it('rejects nontradeable blueprint and malformed stock history',()=>{
  const s=addItems(initial,gameCatalog,{definitionId:'item.blueprint_axe',quantity:1,rarity:'rare',effects:[]},ids());
  expect(()=>sellNpc(s,gameCatalog,s.inventory[0]!.id,1)).toThrow();
  const invalidHistory:Record<string,number>[]=[{'item.stone':31},{'item.stone':-1},{'item.unknown':1}];
  for(const npcPurchased of invalidHistory)
   expect(()=>encodeSave({...s,npcPurchased},gameCatalog,'2026-01-01T00:00:00.000Z')).toThrow();
 });
});

it('charges 150 percent of the matching common sell price, rounding only fractional coins upward',()=>{
 const offers=buyOffers({...initial,currency:1000},gameCatalog);
 expect(offers.length).toBeGreaterThan(0);
 for(const offer of offers){
  const value=sellUnitPrice({id:'instance.sample',definitionId:offer.id,quantity:1,rarity:'common',effects:[]},gameCatalog);
  expect(offer.price).toBe(Math.ceil(value*1.5));
  expect(offer.price).toBeGreaterThan(value);
 }
 expect(offers.find(x=>x.id==='item.stone')?.price).toBe(3);
 expect(offers.find(x=>x.id==='item.fiber')?.price).toBe(2);
});

it('allows selling the entire held stack beyond the old 99 limit and rejects overselling',()=>{
 const state={...initial,inventory:[{id:'instance.large' as const,definitionId:'item.stone' as const,quantity:99_990_000,rarity:'common' as const,effects:[]}]};
 expect(()=>sellNpc(state,gameCatalog,'instance.large',99_990_001)).toThrow();
 const sold=sellNpc(state,gameCatalog,'instance.large',99_990_000);
 expect(sold.inventory).toEqual([]);expect(sold.currency).toBe(state.currency+199_980_000);
 expect(state.inventory[0]!.quantity).toBe(99_990_000);
});
