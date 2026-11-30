import type {ItemDefinitionId,RecipeId} from './ids';
import type {Rarity} from './item';
export interface QuestRequirement {readonly itemId:ItemDefinitionId;readonly quantity:number;readonly crafted?:true;readonly consume?:true}
export interface QuestDefinition {
 readonly id:string;readonly npcId:string;readonly title:string;readonly description:string;
 readonly afterChoice:string;readonly hidden?:true;readonly requirements:readonly QuestRequirement[];
 readonly reward:{readonly currency:number;readonly item?:{readonly definitionId:ItemDefinitionId;readonly quantity:number;readonly rarity:Rarity};readonly blueprint?:RecipeId};
}
export interface QuestProgress {readonly id:string;readonly status:'accepted'|'claimed'}
