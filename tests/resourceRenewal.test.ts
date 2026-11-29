import { describe, expect, it } from 'vitest';
import { createInitialGameState } from '../src/core/model/gameState';
import { gameCatalog } from '../src/data/catalog';
import { primitiveResources } from '../src/data/resourceNodes';
import { renewPrimitiveResources, gatherResource } from '../src/game/systems/gathering';
import { decodeSave, encodeSave } from '../src/core/save/codec';

const initial = () => createInitialGameState('player.test', '旅人');
const allIds = primitiveResources.map((node) => node.id);

describe('primitive resource renewal', () => {
  it('rejects renewal until all current nodes are depleted', () => {
    expect(() => renewPrimitiveResources(initial())).toThrow();
    expect(() => renewPrimitiveResources({ ...initial(), gatheredResourceIds: allIds.slice(1) })).toThrow();
  });
  it('clears only current nodes and retains inventory and unrelated markers', () => {
    const node = primitiveResources[0]!;
    const gathered = gatherResource(initial(), gameCatalog, node.id, node, () => 'instance.loot');
    const before = { ...gathered, gatheredResourceIds: [...allIds, 'resource.future'] };
    const after = renewPrimitiveResources(before);
    expect(after.inventory).toEqual(gathered.inventory);
    expect(after.gatheredResourceIds).toEqual(['resource.future']);
    expect(before.gatheredResourceIds).toHaveLength(allIds.length + 1);
    expect(decodeSave(encodeSave(after, gameCatalog, '2026-01-01T00:00:00.000Z'), gameCatalog)).toMatchObject({ ok: true, envelope: { state: after } });
  });
  it('allows renewed nodes to be gathered again', () => {
    const node = primitiveResources[0]!;
    const renewed = renewPrimitiveResources({ ...initial(), gatheredResourceIds: allIds });
    const after = gatherResource(renewed, gameCatalog, node.id, node, () => 'instance.loot');
    expect(after.inventory[0]?.quantity).toBe(node.quantity);
  });
});
