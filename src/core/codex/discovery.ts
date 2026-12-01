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
/** Only explicit creator metadata for this character is proof of personal manufacture. */
export function craftedDiscoveries(state:GameState):Discovery[] {
 const entries=new Map<string,Discovery>();
 for(const item of [...(state.craftedItems??[]),...state.inventory.filter(i=>i.craftedBy===state.character.id),...(state.shopLayout??[]).map(p=>p.item).filter(i=>i.craftedBy===state.character.id)]) {
  entries.set(item.definitionId+':'+item.rarity,{definitionId:item.definitionId,rarity:item.rarity});
 }
 return [...entries.values()];
}
export function recordDiscoveries(state: GameState): GameState {
 const entries=discoveries(state),crafted=craftedDiscoveries(state);
 return {...state,...(entries.length||state.discoveredItems!==undefined?{discoveredItems:entries}:{}),...(crafted.length||state.craftedItems!==undefined?{craftedItems:crafted}:{})};
}
