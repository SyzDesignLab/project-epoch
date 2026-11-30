import type {Catalog} from '../model/catalog';
import type {GameState} from '../model/gameState';
import {findQuest} from '../../data/quests';
import {questView,questStacks} from './rules';
import {validateGameState} from '../validation/gameState';
import {addItems,removeItems,createItemId,type ItemIdFactory} from '../inventory/operations';
import {grantBlueprint,inspectRecipe} from '../recipes/operations';
function checked(s:GameState,c:Catalog){if(validateGameState(s,c).length)throw new Error('角色或任務資料無效。');return s;}
export function acceptQuest(state:GameState,catalog:Catalog,id:string):GameState{
 checked(state,catalog);const q=findQuest(id);
 if(!q||questView(state,q).status!=='available')throw new Error('目前無法接受此任務。');
 return checked({...state,quests:[...(state.quests??[]),{id,status:'accepted'}]},catalog);
}
export function claimQuest(state:GameState,catalog:Catalog,id:string,generate:ItemIdFactory=createItemId):GameState{
 checked(state,catalog);const q=findQuest(id);
 if(!q)throw new Error('未知任務。');
 const view=questView(state,q);
 if(view.status!=='accepted'||!view.ready)throw new Error('尚未接受、條件不足或已領取獎勵。');
 const currency=state.currency+q.reward.currency;
 if(!Number.isSafeInteger(currency))throw new Error('錢幣超過上限。');
 let next=state;
 const oldIds=new Set([...state.inventory,...(state.shopLayout??[]).map(p=>p.item)].map(i=>i.id));
 const fresh=()=>{const id=generate();if(oldIds.has(id))throw new Error('獎勵識別碼重複。');oldIds.add(id);return id;};
 for(const r of q.requirements.filter(r=>r.consume)){
  let remaining=r.quantity;
  for(const i of questStacks(next,r)){
   const count=Math.min(remaining,i.quantity);
   if(count)next=removeItems(next,catalog,i.id,count);
   remaining-=count;if(!remaining)break;
  }
  if(remaining)throw new Error('交付物品不足。');
 }
 if(q.reward.item)next=addItems(next,catalog,{...q.reward.item,effects:[]},fresh);
 if(q.reward.blueprint){
  const recipe=catalog.recipes.get(q.reward.blueprint);
  if(!recipe)throw new Error('獎勵配方無效。');
  const status=inspectRecipe(next,catalog,recipe);
  if(!status.learned&&!status.copies.length)next=grantBlueprint(next,catalog,recipe.id,'quest',fresh);
 }
 return checked({...next,currency,quests:(next.quests??[]).map(p=>p.id===id?{id,status:'claimed'}:p)},catalog);
}
