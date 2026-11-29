import { eraIds, type EraDefinition, type EraId } from './civilization';
import type { ItemDefinition } from './item';
import type { RecipeDefinition } from './recipe';

export interface Catalog {
  readonly eras: ReadonlyMap<EraId, EraDefinition>;
  readonly items: ReadonlyMap<string, ItemDefinition>;
  readonly recipes: ReadonlyMap<string, RecipeDefinition>;
}

function indexById<T extends { readonly id: string }>(definitions: readonly T[]) {
  const map = new Map<T['id'], T>();
  for (const entry of definitions) {
    if (map.has(entry.id)) throw new Error('Duplicate definition: ' + entry.id);
    map.set(entry.id, entry);
  }
  return map;
}

export function createCatalog(
  eras: readonly EraDefinition[],
  items: readonly ItemDefinition[],
  recipes: readonly RecipeDefinition[],
): Catalog {
  const catalog = { eras: indexById(eras), items: indexById(items), recipes: indexById(recipes) };
  for (const id of eraIds) {
    if (!catalog.eras.has(id)) throw new Error('Missing era: ' + id);
  }
  return catalog;
}
