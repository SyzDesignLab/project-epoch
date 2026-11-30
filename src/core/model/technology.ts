import type {EraId} from './civilization';
import type {RecipeId} from './ids';
import type {MaterialRequirement} from './recipe';
export type ResearchTrack='craft'|'survival'|'society'|'gateway';
export interface TechnologyDefinition {
 readonly id:string;readonly name:string;readonly description:string;readonly track:ResearchTrack;
 readonly era:EraId;readonly prerequisites:readonly string[];readonly materials:readonly MaterialRequirement[];
 readonly currency?:number;readonly recipe?:RecipeId;readonly smithingXp?:number;readonly appeal?:number;readonly quest?:string;
 readonly unlockEra?:EraId;
}
