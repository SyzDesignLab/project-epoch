import type { Catalog } from '../model/catalog';
import type { GameState } from '../model/gameState';
import type { ItemDefinition, Rarity } from '../model/item';
import type { ItemDefinitionId } from '../model/ids';
import { rarities } from '../model/item';
import { discoveries } from './discovery';
import { blueprintQuality, hideBlueprint } from '../recipes/quality';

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
  const seen=discoveries(state);
  const items:CodexEntry[]=[];
  for(const definition of catalog.items.values()){
    const observed=rarities.filter(q=>seen.some(d=>d.definitionId===definition.id&&d.rarity===q));
    if(definition.category==='blueprint'){
      const recipe=catalog.recipes.get(definition.recipeId);
      if(!recipe)continue;
      const unlocked=state.knownRecipeIds.includes(recipe.id);
      const rarity=blueprintQuality(recipe);
      const hidden=hideBlueprint(rarity,unlocked);
      const output=catalog.items.get(recipe.output.definitionId);
      items.push({key:'blueprint-'+items.length,name:hidden?'未知':definition.name,tab:hidden?'materials':tabFor(output?.category??'material'),category:'blueprint',rarity,qualities:[rarity],unlocked,hidden,...(hidden?{}:{itemId:definition.id})});
    }else{
      items.push({key:definition.id,name:definition.name,tab:tabFor(definition.category),category:definition.category,rarity:observed.at(-1)??'common',qualities:observed.length?observed:['common'],unlocked:observed.length>0,hidden:false,itemId:definition.id});
    }
  }
  for(const rarity of ['epic','legendary','anomaly'] as const){
    if(!items.some(e=>e.category==='blueprint'&&e.rarity===rarity))items.push({key:'reserved-'+rarity,name:'未知',tab:'materials',category:'blueprint',rarity,qualities:[rarity],unlocked:false,hidden:true});
  }
  return items;
}
export function filterCodex(entries:readonly CodexEntry[],tab:CodexTab,query:string,category:string,rarity:string):CodexEntry[]{
  const term=query.trim().normalize('NFC').toLowerCase();
  return entries.filter(e=>e.tab===tab&&(category==='all'||category===e.category)&&(rarity==='all'||e.qualities.some(q=>q===rarity))&&(!term||e.name.normalize('NFC').toLowerCase().includes(term)));
}
