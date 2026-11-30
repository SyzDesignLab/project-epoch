import type {Catalog} from '../model/catalog';
import type {GameState} from '../model/gameState';
import type {DialogueProgress} from '../model/dialogue';
import {findNpc,findNode} from '../../data/npcs';
import {validateGameState} from '../validation/gameState';
import {advanceAffinity} from './affinity';
import {dialogueView,MAX_DIALOGUE_COMPLETIONS} from './rules';
function checked(state:GameState,catalog:Catalog){if(validateGameState(state,catalog).length)throw new Error('角色或對話資料無效。');return state;}
function update(state:GameState,catalog:Catalog,progress:DialogueProgress){
 return checked({...state,npcDialogue:[...(state.npcDialogue??[]).filter(p=>p.npcId!==progress.npcId),progress]},catalog);
}
export function chooseDialogue(state:GameState,catalog:Catalog,npcId:string,expectedNode:string,choiceId:string,random:()=>number=Math.random):GameState{
 checked(state,catalog);
 const npc=findNpc(npcId);if(!npc)throw new Error('未知 NPC。');
 const view=dialogueView(state,npc);
 if(view.progress.nodeId!==expectedNode)throw new Error('對話已更新，請重新讀取。');
 const choice=view.choices.find(c=>c.id===choiceId);
 const next=choice&&findNode(npc,choice.next);
 if(!choice||!next)throw new Error('此對話選項目前不可使用。');
 const progress={...view.progress,nodeId:choice.next,seenChoices:[...new Set([...view.progress.seenChoices,choice.id])],completed:Math.min(MAX_DIALOGUE_COMPLETIONS,view.progress.completed+(next.choices.length?0:1))};
 return update(state,catalog,advanceAffinity(npc,progress,choice,random));
}
export function restartDialogue(state:GameState,catalog:Catalog,npcId:string,expectedNode:string):GameState{
 checked(state,catalog);
 const npc=findNpc(npcId);if(!npc)throw new Error('未知 NPC。');
 const view=dialogueView(state,npc);
 if(view.progress.nodeId!==expectedNode||view.node.choices.length)throw new Error('請先完成目前對話。');
 return update(state,catalog,{...view.progress,nodeId:npc.start});
}
