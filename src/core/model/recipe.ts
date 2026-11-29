import type { Rarity } from './item';
import type { EraId } from './civilization';
import type { ItemDefinitionId, RecipeId } from './ids';

export interface MaterialRequirement {
  readonly definitionId: ItemDefinitionId;
  readonly quantity: number;
}

export interface RecipeDefinition {
  readonly id: RecipeId;
  readonly name: string;
  readonly blueprintRarity: Rarity;
  readonly blueprintId: ItemDefinitionId;
  readonly requiredEra: EraId;
  readonly ingredients: readonly MaterialRequirement[];
  readonly optionalMaterialSlots: number;
  readonly output: MaterialRequirement;
  readonly allowCustomName: boolean;
}

/** Input/output contract only. Crafting execution and probabilities come later. */
export interface CraftingRequest {
  readonly recipeId: RecipeId;
  readonly ingredientInstanceIds: readonly string[];
  readonly optionalMaterialInstanceIds: readonly string[];
  readonly customName?: string;
}
