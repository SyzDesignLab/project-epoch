import type {GameState} from '../model/gameState';
import type {QuestDefinition,QuestRequirement} from '../model/quest';
import {questDefinitions,findQuest} from '../../data/quests';
import {isRecord} from '../validation/primitives';
import {rarities} from '../model/item';
export function questUnlocked(state:GameState,q:QuestDefinition){
 return state.npcDialogue?.some(p=>p.npcId===q.npcId&&p.seenChoices.includes(q.afterChoice)&&(!q.hidden||p.hiddenUnlocked===true))??false;
}
export function questStacks(state:GameState,r:QuestRequirement){
 return state.inventory.filter(i=>i.definitionId===r.itemId&&(!r.crafted||i.craftedBy===state.character.id)).sort((a,b)=>rarities.indexOf(a.rarity)-rarities.indexOf(b.rarity));
}
export function questView(state:GameState,q:QuestDefinition){
 const progress=state.quests?.find(p=>p.id===q.id);
 const lines=q.requirements.map(r=>({...r,held:questStacks(state,r).reduce((n,i)=>n+i.quantity,0)}));
 const ready=lines.every(r=>r.held>=r.quantity);
 return {quest:q,lines,ready,status:progress?.status??(questUnlocked(state,q)?'available':'locked')};
}
export function validQuests(value:unknown,dialogue:unknown):boolean{
 if(!Array.isArray(value)||value.length>questDefinitions.length)return false;
 const ids=new Set<string>();
 for(const p of value){
  if(!isRecord(p)||typeof p.id!=='string'||!findQuest(p.id)||ids.has(p.id)||(p.status!=='accepted'&&p.status!=='claimed'))return false;
  const q=findQuest(p.id)!;
  if(!Array.isArray(dialogue)||!dialogue.some(d=>isRecord(d)&&d.npcId===q.npcId&&Array.isArray(d.seenChoices)&&d.seenChoices.includes(q.afterChoice)&&(!q.hidden||d.hiddenUnlocked===true)))return false;
  ids.add(p.id);
 }
 return true;
}
