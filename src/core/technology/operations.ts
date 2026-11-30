import type {Catalog} from '../model/catalog';
import type {GameState} from '../model/gameState';
import {findTechnology} from '../../data/technologies';
import {researchView,researchStacks,validateTechnologyDefinitions} from './rules';
import {validateGameState} from '../validation/gameState';
import {removeItems} from '../inventory/operations';
export function researchTechnology(state:GameState,catalog:Catalog,id:string):GameState{
 if(validateGameState(state,catalog).length||validateTechnologyDefinitions(catalog).length)throw new Error('角色或科技資料無效。');
 const t=findTechnology(id);
 if(!t||!researchView(state,t).ready)throw new Error('科技已研究或尚未符合研究條件。');
 let next=state;
 for(const m of t.materials){
  let remaining=m.quantity;
  for(const item of researchStacks(next,m.definitionId)){
   const count=Math.min(remaining,item.quantity);
   if(count)next=removeItems(next,catalog,item.id,count);
   remaining-=count;if(!remaining)break;
  }
  if(remaining)throw new Error('研究材料不足。');
 }
 const era=t.unlockEra;
 const civilization=era&&!next.civilization.unlockedEraIds.includes(era)?{...next.civilization,unlockedEraIds:[...next.civilization.unlockedEraIds,era]}:next.civilization;
 const result:GameState={...next,civilization,currency:next.currency-(t.currency??0),researchedTechIds:[...(next.researchedTechIds??[]),id]};
 if(validateGameState(result,catalog).length)throw new Error('研究結果無效。');
 return result;
}
