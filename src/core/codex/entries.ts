import type { Catalog } from '../model/catalog';
import type { GameState } from '../model/gameState';
import type { ItemDefinition, Rarity } from '../model/item';
import type { ItemDefinitionId } from '../model/ids';
import { rarities } from '../model/item';
import { discoveries, craftedDiscoveries } from './discovery';

export const codexTabs=['materials','weapons','equipment','accessories','furniture'] as const;
export type CodexTab=typeof codexTabs[number];
export interface CodexEntry {
  readonly key:string; readonly name:string; readonly tab:CodexTab;
  readonly category:ItemDefinition['category']; readonly rarity:Rarity; readonly qualities:readonly Rarity[];
  readonly unlocked:boolean; readonly hidden:boolean; readonly itemId?:ItemDefinitionId;
}
function tabFor(category:ItemDefinition['category']):CodexTab {
  if(category==='weapon')return 'weapons';
  if(category==='armor'||category==='tool')return 'equipment';
  if(category==='decoration')return 'furniture';
  if(category==='accessory')return 'accessories';
  return 'materials';
}
export function codexEntries(state:GameState,catalog:Catalog):CodexEntry[] {
  const seen=discoveries(state),crafted=craftedDiscoveries(state);
  const outputs=new Set([...catalog.recipes.values()].map(r=>r.output.definitionId));
  const items:CodexEntry[]=[];
  for(const definition of catalog.items.values()){
    if(definition.category==='blueprint')continue;
    const history=outputs.has(definition.id)?crafted:seen;
    const observed=rarities.filter(q=>history.some(d=>d.definitionId===definition.id&&d.rarity===q));
    if(!observed.length)continue;
    items.push({key:definition.id,name:definition.name,tab:tabFor(definition.category),category:definition.category,rarity:observed.at(-1)!,qualities:observed,unlocked:true,hidden:false,itemId:definition.id});
  }
  return items;
}
export function filterCodex(entries:readonly CodexEntry[],tab:CodexTab,query:string,category:string,rarity:string):CodexEntry[]{
  const term=query.trim().normalize('NFC').toLowerCase();
  return entries.filter(e=>e.tab===tab&&(category==='all'||category===e.category)&&(rarity==='all'||e.qualities.some(q=>q===rarity))&&(!term||e.name.normalize('NFC').toLowerCase().includes(term)));
}
