import type {DialogueProgress, NpcDefinition, DialogueChoice} from '../model/dialogue';
export const HIDDEN_MIN_AFFINITY=10;
export const HIDDEN_CHANCE=.25;
export const HIDDEN_PITY=2;
export const affinityTitles=['萍水相逢','漸識其心','相知相惜','心照不宣','深信不疑','命運之絆'] as const;
export function affinityScore(npc:NpcDefinition,progress:DialogueProgress):number{
 const seen=new Set(progress.seenChoices);
 return Math.min(100,Object.values(npc.nodes).flatMap(n=>n.choices).reduce((sum,c)=>sum+(seen.has(c.id)?c.affinity??0:0),0));
}
/** One chance per distinct meaningful branch, including legacy branches not yet evaluated. */
export function advanceAffinity(npc:NpcDefinition,progress:DialogueProgress,choice:DialogueChoice,random:()=>number):DialogueProgress{
 if(!choice.affinity||progress.hiddenUnlocked||affinityScore(npc,progress)<HIDDEN_MIN_AFFINITY||progress.hiddenAttempts?.includes(choice.id))return progress;
 const hiddenAttempts=[...(progress.hiddenAttempts??[]),choice.id];
 const roll=random();
 if(!Number.isFinite(roll)||roll<0||roll>=1)throw new Error('隱藏對話隨機數無效。');
 return {...progress,hiddenAttempts,...(roll<HIDDEN_CHANCE||hiddenAttempts.length>=HIDDEN_PITY?{hiddenUnlocked:true as const}:{})};
}
