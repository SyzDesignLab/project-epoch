import type { GameState } from '../model/gameState';
import type { RecipeDefinition } from '../model/recipe';
import type { ItemDefinition, ItemEffect, ItemInstance, Workmanship } from '../model/item';
export const SMITH_XP_PER_LEVEL=100;
export const SMITH_MAX_LEVEL=5;
export const SMITH_TITLES=['初火學徒','淬火匠人','百鍊巧匠','玄火名匠','天工宗師','造物神匠'] as const;
export const workmanshipLabels={rough:'殘工',imperfect:'粗製',flawless:'無瑕',masterwork:'匠心'} as const;
export function smithLevel(state:GameState){return Math.min(SMITH_MAX_LEVEL,Math.floor((state.smithingXp??0)/SMITH_XP_PER_LEVEL));}
export function smithRequirement(recipe:RecipeDefinition,output:ItemDefinition):number|undefined{
 return ['weapon','tool','armor','accessory'].includes(output.category)?recipe.smithingLevel??1:undefined;
}
export function smithStatus(state:GameState,recipe:RecipeDefinition,output:ItemDefinition){
 const required=smithRequirement(recipe,output), level=smithLevel(state);
 if(required===undefined)return {required,level,success:100,grade:undefined,basicReady:true};
 const xp=state.smithingXp??0;
 const gap=required*SMITH_XP_PER_LEVEL-xp;
 const success=gap<=0?100:gap>75?0:gap>50?40:gap>100?0:70;
 const grade:Workmanship['grade']=level>=required+1?'masterwork':level>=required?'flawless':gap>50?'rough':'imperfect';
 return {required,level,success,grade,basicReady:level>=required};
}
export function addSmithXp(state:GameState,required:number|undefined,attempts:number,success:boolean):GameState{
 if(required===undefined)return state;
 return {...state,smithingXp:Math.min(SMITH_MAX_LEVEL*SMITH_XP_PER_LEVEL,(state.smithingXp??0)+attempts*(success?5:3))};
}
export function makeWorkmanship(grade:Workmanship['grade']|undefined,output:ItemDefinition,random:()=>number=Math.random):Workmanship|undefined{
 if(!grade)return undefined;
 if(grade==='flawless'||grade==='masterwork')return {grade};
 const possible='baseEffects' in output?output.baseEffects.filter(e=>e.kind==='attack'||e.kind==='durability'||e.kind==='defense'):[];
 if(!possible.length)throw new Error('此鍛造物品缺少可調整性能。');
 const roll=random();
 if(!Number.isFinite(roll)||roll<0||roll>=1)throw new Error('隨機數無效。');
 return {grade,defect:possible[Math.floor(roll*possible.length)]!.kind};
}
/** Workmanship changes base stats only; material rarity and optional effects are independent. */
export function workmanshipStats(definition:ItemDefinition,item:ItemInstance):ItemEffect[]{
 if(!('baseEffects' in definition))return [];
 return definition.baseEffects.map(e=>{
  const w=item.workmanship;
  const multiplier=w?.grade==='masterwork'?1.1:w?.defect===e.kind?(w.grade==='rough'?.7:.85):1;
  return {...e,value:Math.max(1,Math.round(e.value*multiplier))};
 });
}
