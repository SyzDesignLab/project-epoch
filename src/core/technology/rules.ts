import type {GameState} from '../model/gameState';
import type {TechnologyDefinition} from '../model/technology';
import type {Catalog} from '../model/catalog';
import {technologies,findTechnology} from '../../data/technologies';
import {findQuest} from '../../data/quests';
import {shopMetrics} from '../decoration/layout';
import {rarities} from '../model/item';
import {hasDuplicates,isInteger,isRecord} from '../validation/primitives';
export function researchStacks(state:GameState,id:string){
 return state.inventory.filter(i=>i.definitionId===id).sort((a,b)=>rarities.indexOf(a.rarity)-rarities.indexOf(b.rarity));
}
export function researchView(state:GameState,tech:TechnologyDefinition){
 const known=state.researchedTechIds??[];
 const learned=known.includes(tech.id);
 const prerequisites=tech.prerequisites.map(id=>({id,ready:known.includes(id)}));
 const materials=tech.materials.map(m=>({...m,held:researchStacks(state,m.definitionId).reduce((sum,i)=>sum+i.quantity,0)}));
 const gates=[
  {key:'era',ready:state.civilization.unlockedEraIds.includes(tech.era)},
  {key:'recipe',ready:!tech.recipe||state.knownRecipeIds.includes(tech.recipe)},
  {key:'smithing',ready:(state.smithingXp??0)>=(tech.smithingXp??0)},
  {key:'appeal',ready:shopMetrics(state.shopLayout??[]).appeal>=(tech.appeal??0)},
  {key:'quest',ready:!tech.quest||state.quests?.some(q=>q.id===tech.quest&&q.status==='claimed')===true},
  {key:'currency',ready:state.currency>=(tech.currency??0)}
 ];
 const ready=!learned&&prerequisites.every(p=>p.ready)&&materials.every(m=>m.held>=m.quantity)&&gates.every(g=>g.ready);
 return {learned,ready,prerequisites,materials,gates};
}
/** Stored research is monotonic; temporary costs and shop appeal are not rechecked on load. */
export function validResearch(value:unknown,civilization:unknown,recipes:unknown,xp:unknown,quests:unknown):boolean{
 if(!Array.isArray(value)||value.length>technologies.length||hasDuplicates(value)||!isRecord(civilization)||!Array.isArray(civilization.unlockedEraIds))return false;
 const eras=civilization.unlockedEraIds;
 return value.every(id=>{
  const t=typeof id==='string'?findTechnology(id):undefined;
  return !!t&&eras.includes(t.era)&&(!t.unlockEra||eras.includes(t.unlockEra))&&t.prerequisites.every(p=>value.includes(p))&&
   (!t.recipe||(Array.isArray(recipes)&&recipes.includes(t.recipe)))&&
   (!t.smithingXp||(isInteger(xp)&&xp>=t.smithingXp))&&
   (!t.quest||(Array.isArray(quests)&&quests.some(q=>isRecord(q)&&q.id===t.quest&&q.status==='claimed')));
 });
}
export function validateTechnologyDefinitions(catalog:Catalog):string[]{
 const errors:string[]=[];
 if(hasDuplicates(technologies.map(t=>t.id)))errors.push('Duplicate technology ID');
 const visit=(id:string,path:readonly string[]):boolean=>{
  const t=findTechnology(id);return !!t&&!path.includes(id)&&t.prerequisites.every(p=>visit(p,[...path,id]));
 };
 for(const t of technologies){
  if(!visit(t.id,[])||!catalog.eras.has(t.era)||(t.unlockEra!==undefined&&!catalog.eras.has(t.unlockEra))||
    (t.recipe!==undefined&&!catalog.recipes.has(t.recipe))||(t.quest!==undefined&&!findQuest(t.quest))||
    hasDuplicates(t.prerequisites)||hasDuplicates(t.materials.map(m=>m.definitionId))||
    t.materials.some(m=>catalog.items.get(m.definitionId)?.category!=='material'||!isInteger(m.quantity,1))||
    !isInteger(t.currency??0)||!isInteger(t.appeal??0)||!isInteger(t.smithingXp??0)||(t.smithingXp??0)>500)errors.push('Invalid technology: '+t.id);
 }
 return errors;
}
