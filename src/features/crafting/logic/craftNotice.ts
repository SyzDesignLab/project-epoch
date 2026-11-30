import type {Catalog} from '../../../core/model/catalog';
import type {GameState} from '../../../core/model/gameState';
import type {RecipeId} from '../../../core/model/ids';
import type {Rarity,Workmanship} from '../../../core/model/item';
import type {AdvancedResult} from '../../../core/crafting/advanced';
import {inspectCraft} from '../../../core/crafting/operations';
import {workmanshipLabels} from '../../../core/crafting/smithing';
import {rarityLabels} from '../../inventory/logic/presentation';
export function craftNoticeLabel(name:string,rarity:Rarity,grade?:Workmanship['grade']){
 return name+'．'+(grade?workmanshipLabels[grade]:rarityLabels[rarity]);
}
export function basicCraftNotice(state:GameState,catalog:Catalog,id:RecipeId,count:number){
 const recipe=catalog.recipes.get(id)!;
 const status=inspectCraft(state,catalog,id);
 return {label:craftNoticeLabel(catalog.items.get(recipe.output.definitionId)!.name,'common',status.smith.grade),quantity:count*recipe.output.quantity,itemId:recipe.output.definitionId,options:{kind:'craft' as const,rarity:'common' as const,grade:status.smith.grade}};
}
export function advancedCraftNotice(result:AdvancedResult,catalog:Catalog,id:RecipeId){
 if(result.outcome==='failure')return undefined;
 const recipe=catalog.recipes.get(id)!;
 return {label:craftNoticeLabel(result.customName??catalog.items.get(recipe.output.definitionId)!.name,result.outcome,result.workmanship?.grade),quantity:result.quantity,itemId:recipe.output.definitionId,options:{kind:'craft' as const,rarity:result.outcome,grade:result.workmanship?.grade}};
}
