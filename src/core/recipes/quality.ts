import { rarities, type Rarity } from '../model/item';
import type { RecipeDefinition } from '../model/recipe';
export type BlueprintSource = 'chest' | 'monster' | 'npc' | 'quest' | 'purchase';
const highSources: readonly BlueprintSource[] = ['npc','quest','purchase'];
export const blueprintSources: Readonly<Record<Rarity,readonly BlueprintSource[]>> = {
  common:['chest'], uncommon:['chest'], rare:['monster'], epic:highSources, legendary:highSources, anomaly:highSources,
};
export const blueprintQuality = (recipe: RecipeDefinition): Rarity => recipe.blueprintRarity;
export function canAcquireBlueprint(rarity:Rarity,source:BlueprintSource):boolean {
  return blueprintSources[rarity].includes(source);
}
export function hideBlueprint(rarity:Rarity,learned:boolean):boolean {
  return !learned && rarities.indexOf(rarity)>=rarities.indexOf('epic');
}
