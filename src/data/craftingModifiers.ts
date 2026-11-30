import type { ItemDefinitionId, RecipeId } from '../core/model/ids';
import type { ItemEffect } from '../core/model/item';
export interface CraftModifier { readonly materialId:ItemDefinitionId; readonly effect:ItemEffect }
/** Provisional recipe-specific experiments; no combat/use activation yet. */
export const craftingModifiers:Readonly<Partial<Record<RecipeId,readonly CraftModifier[]>>> = {
 'recipe.stone_blade':[{materialId:'item.flint',effect:{kind:'attack',value:2}},{materialId:'item.bone',effect:{kind:'attack',value:1}},{materialId:'item.resin',effect:{kind:'durability',value:5}}],
 'recipe.stone_axe':[{materialId:'item.resin',effect:{kind:'durability',value:5}},{materialId:'item.bone',effect:{kind:'durability',value:3}},{materialId:'item.flint',effect:{kind:'durability',value:2}}],
 'recipe.roasted_meat':[{materialId:'item.berries',effect:{kind:'heal',value:5}}],
};
export function modifiersFor(id:RecipeId):readonly CraftModifier[]{return craftingModifiers[id]??[];}
