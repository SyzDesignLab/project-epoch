import type { Catalog } from '../../../core/model/catalog';
import type { GameState } from '../../../core/model/gameState';
import { addItems, createItemId, type ItemIdFactory } from '../../../core/inventory/operations';
import { previewSupplies } from '../../../data/previewSupplies';

export function claimPreviewSupplies(state: GameState, catalog: Catalog, generate: ItemIdFactory = createItemId): GameState {
  if (state.previewSuppliesClaimed) throw new Error('開發預覽補給已領取。');
  const next = previewSupplies.reduce((current, grant) => addItems(current, catalog, grant, generate), state);
  return { ...next, previewSuppliesClaimed: true };
}
