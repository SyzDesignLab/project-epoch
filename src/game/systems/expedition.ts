import {scanSample} from '../../core/biosafety/edenEye';
import type { GameState } from '../../core/model/gameState';
import {gameCatalog} from '../../data/catalog';
import {backpackCapacity,type BackpackTier} from '../../core/model/backpack';
import type { Catalog } from '../../core/model/catalog';
import type { ItemDefinitionId, PlayerId } from '../../core/model/ids';
import { addItems, createItemId, type ItemIdFactory } from '../../core/inventory/operations';
import { mergeMastery, mergeMasteryPractice, normalizeMastery, type Mastery } from '../../core/progression/mastery';
import { fixedPrimitiveMap, type PrimitiveMap } from '../maps/primitiveMap';
import { mapEra } from '../maps/eraMap';
import { GATHER_RANGE } from '../../data/resourceNodes';
import type { WorldPoint } from '../config/dimensions';
import { isWalkable } from './movement';

export type Outcome = 'withdrawn' | 'defeated';
export interface Expedition {
  readonly map: PrimitiveMap;
  readonly playerId: PlayerId;
  readonly gathered: readonly string[];
  readonly enemyDefeated: boolean;
  readonly enemyKillCount?:number;
  readonly backpackTier:BackpackTier;
  readonly loot:readonly LootLine[];
  readonly collectedByNode:Readonly<Record<string,number>>;
  readonly uncollectedLoot:readonly LootLine[];
}
export interface LootLine { readonly id: ItemDefinitionId; readonly quantity: number }
export interface SettlementLine extends LootLine { readonly kept: number; readonly lost: number; readonly biosafetyBlocked?:number }
export const DEFEAT_KEEP_RATIO = 0.5;
export const RAPTOR_LOOT: readonly LootLine[] = [
  { id: 'item.dinosaur_meat', quantity: 4 },
  { id: 'item.bone', quantity: 2 },
];
export const GUARDIAN_LOOT: readonly LootLine[] = [
  { id:'item.stone',quantity:4 }, { id:'item.flint',quantity:2 },
];
export function enemyLoot(map: PrimitiveMap): readonly LootLine[] {
  return mapEra(map)==='ancient'?GUARDIAN_LOOT:RAPTOR_LOOT;
}
export function startExpedition(playerId: PlayerId, map: PrimitiveMap = fixedPrimitiveMap,backpackTier:BackpackTier='basic'): Expedition {
  return { playerId, map, gathered: [], enemyDefeated: false,backpackTier,loot:[],collectedByNode:{},uncollectedLoot:[] };
}
/** Totals are authoritative; one stack per catalog maxStack units consumes one slot. */
export function occupiedBackpackSlots(loot:readonly LootLine[],catalog:Catalog=gameCatalog):number{
 return loot.reduce((n,line)=>n+Math.ceil(line.quantity/(catalog.items.get(line.id)?.maxStack??1)),0);
}
export function remainingBackpackQuantity(loot:readonly LootLine[],id:ItemDefinitionId,capacity:number,catalog:Catalog=gameCatalog):number{
 const max=catalog.items.get(id)?.maxStack;
 if(!max)return 0;
 const quantity=loot.find(line=>line.id===id)?.quantity??0;
 const openSlots=Math.max(0,capacity-occupiedBackpackSlots(loot,catalog));
 return openSlots*max+Math.ceil(quantity/max)*max-quantity;
}
export function remainingNodeQuantity(expedition:Expedition,id:string):number{
 const node=expedition.map.resources.find(n=>n.id===id);
 return Math.max(0,(node?.quantity??0)-(expedition.collectedByNode[id]??0));
}
function addLoot(loot:readonly LootLine[],id:ItemDefinitionId,quantity:number):LootLine[]{
 if(quantity===0)return [...loot];
 const old=loot.find(line=>line.id===id);
 return old?loot.map(line=>line.id===id?{id,quantity:line.quantity+quantity}:line):[...loot,{id,quantity}];
}
export function lootDelta(before:Expedition,after:Expedition):LootLine[]{
 return after.loot.map(line=>({id:line.id,quantity:line.quantity-(before.loot.find(x=>x.id===line.id)?.quantity??0)})).filter(line=>line.quantity>0);
}
export function collectNode(expedition: Expedition, id: string, position: WorldPoint): Expedition {
  const node = expedition.map.resources.find(entry => entry.id === id);
  if (!node || expedition.gathered.includes(id) || !isWalkable(position,expedition.map.obstacles,expedition.map.bounds) ||
    Math.hypot(position.x-node.x,position.y-node.y)>GATHER_RANGE) throw new Error('資源不可採集。');
  const amount=Math.min(remainingNodeQuantity(expedition,id),remainingBackpackQuantity(expedition.loot,node.itemId,backpackCapacity(expedition.backpackTier)));
  if(amount===0)return expedition;
  const total=(expedition.collectedByNode[id]??0)+amount;
  return {...expedition,loot:addLoot(expedition.loot,node.itemId,amount),collectedByNode:{...expedition.collectedByNode,[id]:total},gathered:total===node.quantity?[...expedition.gathered,id]:expedition.gathered};
}
export function recordVictory(expedition: Expedition): Expedition {
  return expedition.enemyDefeated ? expedition : recordPopulationVictories(expedition,1);
}
export function recordPopulationVictories(expedition:Expedition,count:number):Expedition{
 const previous=expedition.enemyKillCount??Number(expedition.enemyDefeated);
 if(!Number.isSafeInteger(count)||count<=previous)return expedition;
 let loot=expedition.loot,uncollectedLoot=expedition.uncollectedLoot;
 for(const line of enemyLoot(expedition.map)){
  const requested=line.quantity*(count-previous);
  if(!Number.isSafeInteger(requested))throw new Error('無效戰利品數量。');
  const amount=Math.min(requested,remainingBackpackQuantity(loot,line.id,backpackCapacity(expedition.backpackTier)));
  loot=addLoot(loot,line.id,amount);
  uncollectedLoot=addLoot(uncollectedLoot,line.id,requested-amount);
 }
 return {...expedition,enemyDefeated:true,enemyKillCount:count,loot,uncollectedLoot};
}
export function expeditionLoot(expedition: Expedition): LootLine[] {
  return [...expedition.loot];
}
export function settlementLines(expedition: Expedition, outcome: Outcome): SettlementLine[] {
  return expeditionLoot(expedition).map(line=>{
    const retained=outcome==='withdrawn'?line.quantity:Math.floor(line.quantity*DEFEAT_KEEP_RATIO);
    const kept=scanSample(line.id).authorized?retained:0;
    return {...line,kept,lost:line.quantity-kept,...(retained>kept?{biosafetyBlocked:retained-kept}:{})};
  });
}
/** Apply once using the save hook's compare-and-swap. Does not mutate the input. */
export function settleExpedition(state: GameState, catalog: Catalog, expedition: Expedition, outcome: Outcome, mastery: Mastery, generate: ItemIdFactory=createItemId, practice?:Mastery): GameState {
  if(state.character.id!==expedition.playerId || state.civilization.currentEra!==mapEra(expedition.map) || !state.civilization.unlockedEraIds.includes(mapEra(expedition.map))) throw new Error('探索角色或時代已變更。');
  let result: GameState={...state,character:{...state.character,mastery:mergeMastery(normalizeMastery(state.character.mastery),mastery),...(practice?{masteryPractice:mergeMasteryPractice(normalizeMastery(state.character.mastery),normalizeMastery(state.character.masteryPractice),mastery,practice)}:{}),stats:{...state.character.stats,health:state.character.stats.maxHealth}}};
  if(occupiedBackpackSlots(expedition.loot,catalog)>backpackCapacity(expedition.backpackTier))throw new Error('探索背包容量無效。');
  for(const line of settlementLines(expedition,outcome)) if(line.kept>0) result=addItems(result,catalog,{definitionId:line.id,quantity:line.kept,rarity:'common',effects:[]},generate);
  return result;
}

/** The backpack shows real bounded stacks; totals remain the authoritative expedition ledger. */
export function expeditionStacks(loot:readonly LootLine[],catalog:Catalog):LootLine[]{
 return loot.flatMap(line=>{
  const max=catalog.items.get(line.id)?.maxStack;
  if(!max||line.quantity<=0)return [];
  const stacks:LootLine[]=[];
  for(let remaining=line.quantity;remaining>0;remaining-=max)stacks.push({id:line.id,quantity:Math.min(max,remaining)});
  return stacks;
 });
}
export function shortcutStackQuantity(id:ItemDefinitionId|null,loot:readonly LootLine[],catalog:Catalog):number{
 return id?Math.min(loot.find(line=>line.id===id)?.quantity??0,catalog.items.get(id)?.maxStack??0):0;
}
