import type {GameState} from '../model/gameState';
import type {DialogueCondition,DialogueProgress,NpcDefinition} from '../model/dialogue';
import {findNpc,findNode,npcDefinitions} from '../../data/npcs';
import {HIDDEN_PITY} from './affinity';
import {shopMetrics} from '../decoration/layout';
import {isInteger,isRecord,hasDuplicates} from '../validation/primitives';
export const MAX_DIALOGUE_COMPLETIONS=10000;
export function conditionMet(state:GameState,condition?:DialogueCondition):boolean{
 if(!condition)return true;
 switch(condition.kind){
  case 'era':return state.civilization.unlockedEraIds.includes(condition.era);
  case 'appeal':return shopMetrics(state.shopLayout??[]).appeal>=condition.minimum;
  case 'smithing':return (state.smithingXp??0)>=condition.minimum;
 }
}
export function progressFor(state:GameState,npc:NpcDefinition):DialogueProgress{
 return state.npcDialogue?.find(p=>p.npcId===npc.id)??{npcId:npc.id,nodeId:npc.start,seenChoices:[],completed:0};
}
export function dialogueView(state:GameState,npc:NpcDefinition){
 const progress=progressFor(state,npc);
 const node=findNode(npc,progress.nodeId);
 if(!node)throw new Error('對話節點無效。');
 return {progress,node,choices:node.choices.filter(c=>conditionMet(state,c.condition)&&(!c.hidden||(progress.hiddenUnlocked===true&&!progress.seenChoices.includes(c.id))))};
}
export function validDialogue(value:unknown):boolean{
 if(!Array.isArray(value)||value.length>npcDefinitions.length)return false;
 const seen=new Set<string>();
 for(const p of value){
  if(!isRecord(p)||typeof p.npcId!=='string'||seen.has(p.npcId)||typeof p.nodeId!=='string'||!isInteger(p.completed)||p.completed>MAX_DIALOGUE_COMPLETIONS||!Array.isArray(p.seenChoices)||hasDuplicates(p.seenChoices))return false;
  const npc=findNpc(p.npcId);
  if(!npc||!findNode(npc,p.nodeId))return false;
  const choices=Object.values(npc.nodes).flatMap(n=>n.choices.map(c=>c.id));
  if(p.seenChoices.length>choices.length||p.seenChoices.some(id=>!choices.includes(id)))return false;
  const meaningful=Object.values(npc.nodes).flatMap(n=>n.choices.filter(c=>c.affinity).map(c=>c.id));
  if(p.hiddenUnlocked!==undefined&&p.hiddenUnlocked!==true)return false;
  const attempts=p.hiddenAttempts;
  if(attempts!==undefined&&(!Array.isArray(attempts)||attempts.length>HIDDEN_PITY||hasDuplicates(attempts)||attempts.some(id=>!meaningful.includes(id)||!(p.seenChoices as unknown[]).includes(id))))return false;
  if(p.hiddenUnlocked===true&&(!Array.isArray(attempts)||attempts.length===0))return false;
  if(Array.isArray(attempts)&&attempts.length>=HIDDEN_PITY&&p.hiddenUnlocked!==true)return false;
  if((p.nodeId==='secret'||p.seenChoices.includes('secret')||p.seenChoices.includes('secret_end'))&&p.hiddenUnlocked!==true)return false;
  seen.add(p.npcId);
 }
 return true;
}
