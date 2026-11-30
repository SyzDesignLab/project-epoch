import type { Catalog } from '../model/catalog';
import { hasIdPrefix } from '../model/ids';
import { isEraId } from '../model/civilization';
import { effectKinds, rarities } from '../model/item';
import { hasDuplicates, isInteger, isName, isRecord } from './primitives';

export function validEffects(value: unknown): boolean {
  if (!Array.isArray(value)) return false;
  const kinds: unknown[] = [];
  for (const effect of value) {
    if (!isRecord(effect) || !effectKinds.some((kind) => kind === effect.kind) ||
        !isInteger(effect.value, 1)) return false;
    kinds.push(effect.kind);
  }
  return !hasDuplicates(kinds);
}

/** Validates authored catalog definitions and references; does not parse arbitrary JSON. */
export function validateCatalog(catalog: Catalog): string[] {
  const errors: string[] = [];
  for (const [id, era] of catalog.eras) {
    if (!isEraId(id) || id !== era.id || !isName(era.name)) errors.push('Invalid era: ' + id);
  }
  for (const [id, item] of catalog.items) {
    if (id !== item.id || !hasIdPrefix(id, 'item') || !isName(item.name) ||
        !catalog.eras.has(item.originEra) || !catalog.eras.has(item.requiredUseEra) ||
        !isInteger(item.maxStack, 1) || typeof item.tradeable !== 'boolean') {
      errors.push('Invalid item: ' + id);
    }
    if (item.category === 'weapon' || item.category === 'armor' || item.category === 'tool' || item.category === 'accessory') {
      if (item.maxStack !== 1 || !validEffects(item.baseEffects)) errors.push('Invalid gear: ' + id);
    }
    if (item.category === 'blueprint') {
      if (catalog.recipes.get(item.recipeId)?.blueprintId !== id) errors.push('Invalid blueprint: ' + id);
    }
  }
  for (const [id, recipe] of catalog.recipes) {
    const blueprint = catalog.items.get(recipe.blueprintId);
    const output = catalog.items.get(recipe.output.definitionId);
    if (id !== recipe.id || !hasIdPrefix(id, 'recipe') || !isName(recipe.name) ||
        !rarities.includes(recipe.blueprintRarity) || !catalog.eras.has(recipe.requiredEra) || !isInteger(recipe.optionalMaterialSlots) ||
        typeof recipe.allowCustomName !== 'boolean' ||
        (recipe.smithingLevel!==undefined&&(!isInteger(recipe.smithingLevel)||recipe.smithingLevel>4||!output||!('baseEffects' in output))) ||
        blueprint?.category !== 'blueprint' || blueprint.recipeId !== id ||
        !output || output.category === 'blueprint' ||
        !isInteger(recipe.output.quantity, 1) || recipe.output.quantity > output.maxStack) {
      errors.push('Invalid recipe: ' + id);
    }
    if (recipe.ingredients.length === 0 ||
        hasDuplicates(recipe.ingredients.map((entry) => entry.definitionId)) ||
        recipe.ingredients.some((entry) =>
          catalog.items.get(entry.definitionId)?.category !== 'material' ||
          !isInteger(entry.quantity, 1))) {
      errors.push('Invalid ingredients: ' + id);
    }
  }
  return errors;
}
