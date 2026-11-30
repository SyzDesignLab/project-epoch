import type { GameState } from '../model/gameState';
import type { ItemDefinitionId } from '../model/ids';
import type { Rarity } from '../model/item';
export interface Discovery { readonly definitionId: ItemDefinitionId; readonly rarity: Rarity }
export function discoveries(state: GameState): Discovery[] {
  const entries = new Map<string,Discovery>();
  for (const item of [...(state.discoveredItems ?? []),...state.inventory,...(state.shopLayout??[]).map(p=>p.item)]) {
    entries.set(item.definitionId+':'+item.rarity,{definitionId:item.definitionId,rarity:item.rarity});
  }
  return [...entries.values()];
}
export function recordDiscoveries(state: GameState): GameState {
  const entries=discoveries(state);
  return entries.length || state.discoveredItems !== undefined ? {...state,discoveredItems:entries} : state;
}
