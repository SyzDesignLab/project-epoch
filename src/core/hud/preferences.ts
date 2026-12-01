import type { Catalog } from '../model/catalog';
import type { GameState } from '../model/gameState';
import type { ItemDefinitionId } from '../model/ids';
import { isRecord } from '../validation/primitives';
import { findQuest } from '../../data/quests';

export const QUICKBAR_SIZE=10;
export const QUEST_PIN_LIMIT=5;
export function quickbarSlots(state:GameState): readonly (ItemDefinitionId|null)[] {
  return state.quickbarIds??Array.from({length:QUICKBAR_SIZE},()=>null);
}
export function validQuickbar(value:unknown,catalog:Catalog):boolean {
  if(!Array.isArray(value)||value.length!==QUICKBAR_SIZE)return false;
  const ids=value.filter(x=>x!==null);
  return ids.every(x=>typeof x==='string'&&catalog.items.has(x))&&new Set(ids).size===ids.length;
}
export function validQuestPins(value:unknown,quests:unknown):boolean {
  return Array.isArray(value)&&value.length<=QUEST_PIN_LIMIT&&new Set(value).size===value.length&&
    value.every(id=>typeof id==='string'&&Boolean(findQuest(id))&&Array.isArray(quests)&&quests.some(q=>isRecord(q)&&q.id===id&&(q.status==='accepted'||q.status==='claimed')));
}
/** Shortcut is a reference to an item definition, never an item grant. */
export function assignQuickbar(state:GameState,catalog:Catalog,index:number,id:ItemDefinitionId|null):GameState {
  if(!Number.isInteger(index)||index<0||index>=QUICKBAR_SIZE||(id!==null&&!catalog.items.has(id)))throw new Error('無效快捷欄設定。');
  const slots=quickbarSlots(state).map((entry,i)=>i===index?id:id!==null&&entry===id?null:entry);
  if(!validQuickbar(slots,catalog))throw new Error('無效快捷欄資料。');
  return {...state,quickbarIds:slots};
}
export function toggleQuestPin(state:GameState,id:string):GameState {
  const pins=state.pinnedQuestIds??[];
  if(pins.includes(id))return {...state,pinnedQuestIds:pins.filter(x=>x!==id)};
  if(pins.length>=QUEST_PIN_LIMIT)throw new Error('最多釘選五個任務。');
  const next=[...pins,id];
  if(!validQuestPins(next,state.quests))throw new Error('請先接受任務。');
  return {...state,pinnedQuestIds:next};
}

/** Top-row and numpad digits share the ten persistent slots; 0 means slot ten. */
export function quickbarIndexFromKey(key:string):number|undefined {
  if(!/^[0-9]$/.test(key))return undefined;
  return (Number(key)+9)%QUICKBAR_SIZE;
}

/** One scroll step, cyclic over all ten slots, including intentionally empty slots. */
export function stepQuickbar(index:number,delta:number):number {
  const current=Number.isInteger(index)&&index>=0&&index<QUICKBAR_SIZE?index:0;
  if(!Number.isFinite(delta)||delta===0)return current;
  return (current+Math.sign(delta)+QUICKBAR_SIZE)%QUICKBAR_SIZE;
}
/** A selected shortcut is held only if the expedition actually owns that item. */
export function heldQuickbarItem(state:GameState,index:number,loot:readonly {id:ItemDefinitionId;quantity:number}[]):ItemDefinitionId|null {
  const id=quickbarSlots(state)[index];
  return id&&loot.some(line=>line.id===id&&line.quantity>0)?id:null;
}

/** Session-only shortcuts: fill the first truly unassigned slot, never replace a preference. */
export function autoFillQuickbar(slots:readonly (ItemDefinitionId|null)[],ids:readonly ItemDefinitionId[]):readonly (ItemDefinitionId|null)[]{
 const next=[...slots];
 for(const id of ids){if(next.includes(id))continue;const index=next.indexOf(null);if(index<0)break;next[index]=id;}
 return next;
}
export function setSessionQuickbarSlot(slots:readonly (ItemDefinitionId|null)[],index:number,id:ItemDefinitionId|null):readonly (ItemDefinitionId|null)[]{
 return slots.map((entry,i)=>i===index?id:id!==null&&entry===id?null:entry);
}
