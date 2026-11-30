import type { Catalog } from '../model/catalog';
import type { EraId } from '../model/civilization';
import type { GameState } from '../model/gameState';
import { validateGameState } from '../validation/gameState';

export type PlayableEra = 'primitive' | 'ancient';
export function isPlayableEra(era: EraId): era is PlayableEra {
  return era === 'primitive' || era === 'ancient';
}
export function canTravelTo(state: GameState, era: EraId): boolean {
  return isPlayableEra(era) && state.civilization.currentEra !== era && state.civilization.unlockedEraIds.includes(era);
}
export function travelToEra(state: GameState, catalog: Catalog, era: EraId): GameState {
  if (validateGameState(state, catalog).length || !catalog.eras.has(era) || !canTravelTo(state, era)) {
    throw new Error('目前無法切換至此時代。');
  }
  return { ...state, civilization: { ...state.civilization, currentEra: era } };
}
