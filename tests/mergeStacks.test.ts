import {WAREHOUSE_STACK_LIMIT} from '../src/core/inventory/limits';
import { describe, expect, it } from 'vitest';
import { mergeStacks } from '../src/core/inventory/operations';
import { createInitialGameState } from '../src/core/model/gameState';
import type { ItemInstance } from '../src/core/model/item';
import { gameCatalog } from '../src/data/catalog';

const item = (id: string, quantity: number): ItemInstance => ({ id: `instance.${id}`, definitionId: 'item.stone', quantity, rarity: 'common', effects: [] });
const state = (...inventory: ItemInstance[]) => ({ ...createInitialGameState('player.test', '旅人'), inventory });

describe('targeted stack merge', () => {
  it('merges only chosen source and target, retains target ID and other stacks', () => {
    const before = state(item('one', 1), item('five', 5), item('twelve', 12));
    const after = mergeStacks(before, gameCatalog, 'instance.twelve', 'instance.one');
    expect(after.inventory).toEqual([item('one', 13), item('five', 5)]);
    expect(before.inventory.map((x) => x.quantity)).toEqual([1, 5, 12]);
  });
  it('fills target only to max stack and preserves remaining source', () => {
    const before = state(item('source', 20), item('target', WAREHOUSE_STACK_LIMIT-9));
    expect(mergeStacks(before, gameCatalog, 'instance.source', 'instance.target').inventory).toEqual([item('source', 11), item('target', WAREHOUSE_STACK_LIMIT)]);
  });
  it('rejects incompatible metadata, full targets, missing or identical IDs', () => {
    const before = state(item('source', 20), item('full', WAREHOUSE_STACK_LIMIT), { ...item('rare', 1), rarity: 'rare' });
    for (const target of ['instance.full', 'instance.rare', 'instance.missing', 'instance.source'] as const) {
      expect(() => mergeStacks(before, gameCatalog, 'instance.source', target)).toThrow();
    }
    expect(before.inventory).toHaveLength(3);
  });
});
