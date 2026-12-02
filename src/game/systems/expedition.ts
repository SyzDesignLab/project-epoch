import type { GameState } from '../../core/model/gameState';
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
}
export interface LootLine { readonly id: ItemDefinitionId; readonly quantity: number }
export interface SettlementLine extends LootLine { readonly kept: number; readonly lost: number }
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
export function startExpedition(playerId: PlayerId, map: PrimitiveMap = fixedPrimitiveMap): Expedition {
  return { playerId, map, gathered: [], enemyDefeated: false };
}
export function collectNode(expedition: Expedition, id: string, position: WorldPoint): Expedition {
  const node = expedition.map.resources.find(entry => entry.id === id);
  if (!node || expedition.gathered.includes(id) || !isWalkable(position,expedition.map.obstacles,expedition.map.bounds) ||
    Math.hypot(position.x-node.x,position.y-node.y)>GATHER_RANGE) throw new Error('資源不可採集。');
  return { ...expedition, gathered: [...expedition.gathered, id] };
}
export function recordVictory(expedition: Expedition): Expedition {
  return expedition.enemyDefeated ? expedition : { ...expedition, enemyDefeated: true };
}
export function recordPopulationVictories(expedition:Expedition,count:number):Expedition{
 if(!Number.isSafeInteger(count)||count<=(expedition.enemyKillCount??0))return expedition;
 return {...expedition,enemyDefeated:true,enemyKillCount:count};
}
export function expeditionLoot(expedition: Expedition): LootLine[] {
  const totals = new Map<ItemDefinitionId,number>();
  for (const node of expedition.map.resources) if (expedition.gathered.includes(node.id)) totals.set(node.itemId,(totals.get(node.itemId)??0)+node.quantity);
  if (expedition.enemyDefeated) for (const line of enemyLoot(expedition.map)) totals.set(line.id,(totals.get(line.id)??0)+line.quantity*(expedition.enemyKillCount??1));
  return Array.from(totals,([id,quantity])=>({id,quantity}));
}
export function settlementLines(expedition: Expedition, outcome: Outcome): SettlementLine[] {
  return expeditionLoot(expedition).map(line=>{
    const kept=outcome==='withdrawn'?line.quantity:Math.floor(line.quantity*DEFEAT_KEEP_RATIO);
    return {...line,kept,lost:line.quantity-kept};
  });
}
/** Apply once using the save hook's compare-and-swap. Does not mutate the input. */
export function settleExpedition(state: GameState, catalog: Catalog, expedition: Expedition, outcome: Outcome, mastery: Mastery, generate: ItemIdFactory=createItemId, practice?:Mastery): GameState {
  if(state.character.id!==expedition.playerId || state.civilization.currentEra!==mapEra(expedition.map) || !state.civilization.unlockedEraIds.includes(mapEra(expedition.map))) throw new Error('探索角色或時代已變更。');
  let result: GameState={...state,character:{...state.character,mastery:mergeMastery(normalizeMastery(state.character.mastery),mastery),...(practice?{masteryPractice:mergeMasteryPractice(normalizeMastery(state.character.mastery),normalizeMastery(state.character.masteryPractice),mastery,practice)}:{}),stats:{...state.character.stats,health:state.character.stats.maxHealth}}};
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
