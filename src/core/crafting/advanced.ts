import {smithStatus,addSmithXp,makeWorkmanship} from './smithing';
import type { Catalog } from '../model/catalog';
import type { GameState } from '../model/gameState';
import type { RecipeId, ItemInstanceId } from '../model/ids';
import { rarities, type ItemEffect, type Rarity, type Workmanship } from '../model/item';
import { isName } from '../validation/primitives';
import { validateGameState } from '../validation/gameState';
import { addItems,removeItems,createItemId,type ItemIdFactory } from '../inventory/operations';
import { modifiersFor } from '../../data/craftingModifiers';
import { inspectCraft, type Consumption } from './operations';

export interface MaterialSelection { readonly instanceId:ItemInstanceId; readonly quantity:number }
export interface AdvancedRequest {
 readonly recipeId:RecipeId;
 readonly materials:readonly MaterialSelection[];
 readonly extraId?:ItemInstanceId;
 readonly customName?:string;
}
export type CraftOutcome='failure'|'common'|'uncommon'|'rare'|'epic';
export interface Chance { readonly outcome:CraftOutcome; readonly percent:number }
export const MAX_MATERIAL_SCORE=3;
export function craftChances(score:number,extra:boolean):Chance[]{
 if(!Number.isInteger(score)||score<0||score>MAX_MATERIAL_SCORE)throw new Error('材料評分無效。');
 return [
 {outcome:'failure',percent:5+(extra?3:0)},
 {outcome:'common',percent:55-8*score-(extra?10:0)},
 {outcome:'uncommon',percent:25+3*score+(extra?4:0)},
 {outcome:'rare',percent:12+3*score+(extra?3:0)},
 {outcome:'epic',percent:3+2*score},
 ];
}
/** Reweight rarity distribution among successful outcomes to the skill-limited success rate. */
export function limitChances(chances:readonly Chance[],success:number):Chance[]{
 const total=100-chances[0]!.percent;
 const result=chances.map((line,index)=>({...line,percent:index===0?100-success:Math.floor(line.percent*success/total)}));
 result[1]={outcome:'common',percent:result[1]!.percent+100-result.reduce((sum,x)=>sum+x.percent,0)};
 return result;
}
export function rollOutcome(chances:readonly Chance[],random:()=>number):CraftOutcome{
 const roll=random();
 if(!Number.isFinite(roll)||roll<0||roll>=1)throw new Error('隨機數無效。');
 let cumulative=0;
 for(const chance of chances){cumulative+=chance.percent;if(roll*100<cumulative)return chance.outcome;}
 throw new Error('製造機率無效。');
}
export function inspectAdvanced(state:GameState,catalog:Catalog,request:AdvancedRequest){
 const recipe=catalog.recipes.get(request.recipeId);
 if(!recipe||inspectCraft(state,catalog,request.recipeId).maximum<1)throw new Error('尚未學習、文明未解鎖或材料不足。');
 const customName=request.customName?.trim().normalize('NFC');
 if(customName&&(!recipe.allowCustomName||!isName(customName)))throw new Error('自訂名稱須為1–48字且符合配方規則。');
 const seen=new Set<ItemInstanceId>(), totals=new Map<string,number>();
 const plan:Consumption[]=[];
 for(const line of request.materials){
   const stack=state.inventory.find(x=>x.id===line.instanceId);
   if(!stack||seen.has(line.instanceId)||!Number.isSafeInteger(line.quantity)||line.quantity<1||line.quantity>stack.quantity||
    !recipe.ingredients.some(x=>x.definitionId===stack.definitionId))throw new Error('基礎材料選擇無效。');
   seen.add(line.instanceId);
   totals.set(stack.definitionId,(totals.get(stack.definitionId)??0)+line.quantity);
   plan.push({instanceId:stack.id,definitionId:stack.definitionId,rarity:stack.rarity,quantity:line.quantity});
 }
 if(recipe.ingredients.some(x=>totals.get(x.definitionId)!==x.quantity))throw new Error('請精確選擇每種基礎材料的需求數量。');
 const effects:ItemEffect[]=[];
 if(request.extraId!==undefined){
   const stack=state.inventory.find(x=>x.id===request.extraId);
   const modifier=stack&&modifiersFor(recipe.id).find(x=>x.materialId===stack.definitionId);
   const definition=stack&&catalog.items.get(stack.definitionId);
   const used=plan.find(x=>x.instanceId===request.extraId)?.quantity??0;
   if(recipe.optionalMaterialSlots<1||!stack||!modifier||definition?.category!=='material'||stack.quantity<=used||
     !state.civilization.unlockedEraIds.includes(definition.requiredUseEra))throw new Error('追加材料無效或數量不足。');
   effects.push({...modifier.effect});
   if(used){const index=plan.findIndex(x=>x.instanceId===stack.id);const line=plan[index]!;plan[index]={...line,quantity:line.quantity+1};}
   else plan.push({instanceId:stack.id,definitionId:stack.definitionId,rarity:stack.rarity,quantity:1});
 }
 const units=plan.reduce((sum,x)=>sum+x.quantity,0);
 const score=Math.min(MAX_MATERIAL_SCORE,Math.floor(plan.reduce((sum,x)=>sum+rarities.indexOf(x.rarity)*x.quantity,0)/units));
 const output=catalog.items.get(recipe.output.definitionId)!;
 const smith=smithStatus(state,recipe,output);
 const base=craftChances(score,request.extraId!==undefined);
 const chances=smith.required!==undefined&&smith.required>0?limitChances(base,smith.success):base;
 return {recipe,plan,score,effects,chances,customName,smith,output};
}
export interface AdvancedResult { readonly state:GameState; readonly outcome:CraftOutcome; readonly quantity:number; readonly customName?:string; readonly effects:readonly ItemEffect[]; readonly workmanship?:Workmanship }
/** All validation precedes the roll. Failed experiment consumes materials but grants nothing.
 * Caller commits exactly once; do not publish outcome before successful CAS. */
export function executeAdvanced(state:GameState,catalog:Catalog,request:AdvancedRequest,random:()=>number=Math.random,generate:ItemIdFactory=createItemId):AdvancedResult{
 if(validateGameState(state,catalog).length)throw new Error('角色資料無效。');
 const preview=inspectAdvanced(state,catalog,request);
 const outcome=rollOutcome(preview.chances,random);
 const spent=addSmithXp(preview.plan.reduce((s,line)=>removeItems(s,catalog,line.instanceId,line.quantity),state),preview.smith.required,1,outcome!=='failure');
 if(outcome==='failure')return {state:spent,outcome,quantity:0,effects:[]};
 const workmanship=makeWorkmanship(preview.smith.grade,preview.output,random);
 const oldIds=new Set(state.inventory.map(x=>x.id));
 const next=addItems(spent,catalog,{definitionId:preview.recipe.output.definitionId,quantity:preview.recipe.output.quantity,rarity:outcome as Rarity,
   craftedBy:state.character.id,effects:preview.effects,...(workmanship?{workmanship}:{}),...(preview.customName?{customName:preview.customName}:{})},()=>{
   const id=generate();if(oldIds.has(id))throw new Error('製成品識別碼重複。');return id;
 });
 return {state:next,outcome,quantity:preview.recipe.output.quantity,effects:preview.effects,...(workmanship?{workmanship}:{}),...(preview.customName?{customName:preview.customName}:{})};
}
