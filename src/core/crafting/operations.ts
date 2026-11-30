import { smithStatus,addSmithXp,makeWorkmanship } from './smithing';
import type { Catalog } from '../model/catalog';
import type { GameState } from '../model/gameState';
import type { RecipeId, ItemInstanceId, ItemDefinitionId } from '../model/ids';
import { rarities, type Rarity } from '../model/item';
import { inspectRecipe } from '../recipes/operations';
import { addItems, removeItems, createItemId, type ItemIdFactory } from '../inventory/operations';
import { validateGameState } from '../validation/gameState';

export const MAX_CRAFT_BATCH = 99;
export interface Consumption { readonly instanceId: ItemInstanceId; readonly definitionId: ItemDefinitionId; readonly rarity: Rarity; readonly quantity: number }
function recipeFor(catalog:Catalog,id:RecipeId){
  const recipe=catalog.recipes.get(id);
  const output=recipe&&catalog.items.get(recipe.output.definitionId);
  if(!recipe||!output||output.category==='blueprint'||recipe.ingredients.length===0||
    !Number.isSafeInteger(recipe.output.quantity)||recipe.output.quantity<1||
    new Set(recipe.ingredients.map(x=>x.definitionId)).size!==recipe.ingredients.length||
    recipe.ingredients.some(x=>catalog.items.get(x.definitionId)?.category!=='material'||!Number.isSafeInteger(x.quantity)||x.quantity<1))throw new Error('配方無效。');
  return {recipe,output};
}
export function inspectCraft(state:GameState,catalog:Catalog,id:RecipeId){
  const {recipe,output}=recipeFor(catalog,id);
  const status=inspectRecipe(state,catalog,recipe);
  const eraReady=status.eraReady&&state.civilization.unlockedEraIds.includes(output.requiredUseEra);
  const maximum=status.learned&&eraReady?Math.max(0,Math.min(MAX_CRAFT_BATCH,Math.floor(10000/recipe.output.quantity),...status.materials.map(x=>Math.floor(x.held/x.quantity)))):0;
  const smith=smithStatus(state,recipe,output);
  return {learned:status.learned,eraReady,maximum,basicMaximum:smith.basicReady?maximum:0,smith,outputQuantity:recipe.output.quantity};
}
/** Default allocation uses lower rarity first, then existing inventory order. No implicit random quality bonus. */
export function planCraft(state:GameState,catalog:Catalog,id:RecipeId,count:number):Consumption[]{
  const {recipe}=recipeFor(catalog,id);
  const status=inspectCraft(state,catalog,id);
  if(!status.learned)throw new Error('尚未學習配方。');
  if(!status.eraReady)throw new Error('尚未解鎖所需文明。');
  if(!Number.isSafeInteger(count)||count<1||count>status.maximum)throw new Error('製造數量無效或材料不足。');
  const plan:Consumption[]=[];
  for(const requirement of recipe.ingredients){
    let remaining=requirement.quantity*count;
    const stacks=state.inventory.filter(x=>x.definitionId===requirement.definitionId).sort((a,b)=>rarities.indexOf(a.rarity)-rarities.indexOf(b.rarity));
    for(const stack of stacks){
      const quantity=Math.min(stack.quantity,remaining);
      if(quantity>0)plan.push({instanceId:stack.id,definitionId:stack.definitionId,rarity:stack.rarity,quantity});
      remaining-=quantity;
      if(!remaining)break;
    }
    if(remaining)throw new Error('材料不足。');
  }
  return plan;
}
/** Pure, atomic transition; save once using the existing CAS after all validation and grants succeed. */
export function craftItems(state:GameState,catalog:Catalog,id:RecipeId,count:number,generate:ItemIdFactory=createItemId):GameState{
  if(validateGameState(state,catalog).length)throw new Error('角色資料無效。');
  const {recipe,output}=recipeFor(catalog,id);
  const smith=smithStatus(state,recipe,output);
  if(!smith.basicReady)throw new Error('鍛造境界不足，請使用進階試作或練習初始圖紙。');
  const workmanship=makeWorkmanship(smith.grade,output);
  const plan=planCraft(state,catalog,id,count);
  const spent=plan.reduce((current,line)=>removeItems(current,catalog,line.instanceId,line.quantity),state);
  const oldIds=new Set(state.inventory.map(x=>x.id));
  return addItems(addSmithXp(spent,smith.required,count,true),catalog,{definitionId:recipe.output.definitionId,quantity:recipe.output.quantity*count,rarity:'common',craftedBy:state.character.id,effects:[],...(workmanship?{workmanship}:{})},()=>{
    const next=generate();
    if(oldIds.has(next))throw new Error('製成品識別碼重複。');
    return next;
  });
}
