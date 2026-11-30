import type {EraId} from './civilization';
export type DialogueCondition={readonly kind:'era';readonly era:EraId}|{readonly kind:'appeal';readonly minimum:number}|{readonly kind:'smithing';readonly minimum:number};
export interface DialogueChoice {readonly id:string;readonly text:string;readonly next:string;readonly condition?:DialogueCondition;readonly affinity?:number;readonly hidden?:true}
export interface DialogueNode {readonly text:string;readonly choices:readonly DialogueChoice[]}
export interface NpcDefinition {readonly id:string;readonly name:string;readonly role:string;readonly symbol:string;readonly start:string;readonly nodes:Readonly<Record<string,DialogueNode>>}
export interface DialogueProgress {readonly npcId:string;readonly nodeId:string;readonly seenChoices:readonly string[];readonly completed:number;readonly hiddenAttempts?:readonly string[];readonly hiddenUnlocked?:true}
