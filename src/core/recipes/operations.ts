import type { Catalog } from '../model/catalog';
import type { GameState } from '../model/gameState';
import type { RecipeId, ItemInstanceId } from '../model/ids';
import type { RecipeDefinition } from '../model/recipe';
import { addItems, removeItems, createItemId, type ItemIdFactory } from '../inventory/operations';
import { validateGameState } from '../validation/gameState';

export function inspectRecipe(state: GameState, catalog: Catalog, recipe: RecipeDefinition) {
  const learned = state.knownRecipeIds.includes(recipe.id);
  const blueprint = catalog.items.get(recipe.blueprintId);
  const eraReady = state.civilization.unlockedEraIds.includes(recipe.requiredEra) &&
    !!blueprint && state.civilization.unlockedEraIds.includes(blueprint.requiredUseEra);
  const copies = state.inventory.filter(item => item.definitionId === recipe.blueprintId);
  const materials = recipe.ingredients.map(requirement => {
    const held = state.inventory.reduce((sum,item) => sum + (item.definitionId === requirement.definitionId ? item.quantity : 0), 0);
    return { ...requirement, held, missing: Math.max(0, requirement.quantity-held) };
  });
  return { learned, eraReady, copies, materials, materialsReady: materials.every(line => line.missing===0) };
}
function requireRecipe(catalog: Catalog, id: RecipeId): RecipeDefinition {
  const recipe = catalog.recipes.get(id);
  if (!recipe) throw new Error('未知配方。');
  const blueprint = catalog.items.get(recipe.blueprintId);
  if (blueprint?.category !== 'blueprint' || blueprint.recipeId !== id) throw new Error('圖紙與配方不相符。');
  return recipe;
}
function checkState(state: GameState, catalog: Catalog) {
  const issues = validateGameState(state,catalog);
  if (issues.length) throw new Error('角色資料無效：'+issues[0]?.path);
}
/** Acquisition sources may later call addItems with their own eligibility and rewards. */
export function claimPreviewBlueprint(state: GameState, catalog: Catalog, id: RecipeId, allowed: readonly RecipeId[], generate: ItemIdFactory=createItemId): GameState {
  checkState(state,catalog);
  if (!allowed.includes(id)) throw new Error('此圖紙不屬於預覽補給。');
  const recipe = requireRecipe(catalog,id);
  const status = inspectRecipe(state,catalog,recipe);
  if (status.learned || status.copies.length) throw new Error('已學習或持有圖紙。');
  if (!status.eraReady) throw new Error('尚未解鎖所需文明。');
  return addItems(state,catalog,{ definitionId:recipe.blueprintId,quantity:1,rarity:'common',effects:[] },generate);
}
/** One blueprint is consumed and knowledge gained in a single state transition. */
export function learnRecipe(state: GameState, catalog: Catalog, id: RecipeId, instanceId: ItemInstanceId): GameState {
  checkState(state,catalog);
  const recipe = requireRecipe(catalog,id);
  const status = inspectRecipe(state,catalog,recipe);
  if (status.learned) throw new Error('已學習此配方。');
  if (!status.eraReady) throw new Error('尚未解鎖所需文明。');
  if (!status.copies.some(item=>item.id===instanceId)) throw new Error('未持有指定圖紙。');
  const remaining = removeItems(state,catalog,instanceId,1);
  const next = { ...remaining, knownRecipeIds:[...remaining.knownRecipeIds,id] };
  checkState(next,catalog);
  return next;
}
