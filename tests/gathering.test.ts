import { describe, expect, it } from 'vitest';
import { createInitialGameState } from '../src/core/model/gameState';
import { decodeSave, encodeSave } from '../src/core/save/codec';
import { gameCatalog } from '../src/data/catalog';
import { GATHER_RANGE, primitiveResources } from '../src/data/resourceNodes';
import { gatherResource, nearestResource } from '../src/game/systems/gathering';
import { isWalkable } from '../src/game/systems/movement';
import { SPAWN_POINT } from '../src/game/config/dimensions';

const state = () => createInitialGameState('player.test', '旅人');
const node = primitiveResources[0]!;
const generate = () => 'instance.gather_test' as const;

describe('resource gathering', () => {
  it('defines ten unique accessible resources with valid material rewards', () => {
    expect(primitiveResources).toHaveLength(10);
    expect(new Set(primitiveResources.map((entry) => entry.id)).size).toBe(10);
    for (const entry of primitiveResources) {
      expect(isWalkable(entry)).toBe(true);
      expect(gameCatalog.items.get(entry.itemId)?.category).toBe('material');
    }
  });
  it('finds nearby available nodes only', () => {
    expect(nearestResource(node, [])?.id).toBe(node.id);
    expect(nearestResource(node, [node.id])).toBeUndefined();
    expect(nearestResource(SPAWN_POINT, [])).toBeUndefined();
  });
  it('grants inventory and records depletion without mutating input', () => {
    const before = state();
    const after = gatherResource(before, gameCatalog, node.id, node, generate);
    expect(after.inventory[0]).toMatchObject({ definitionId: node.itemId, quantity: node.quantity });
    expect(after.gatheredResourceIds).toEqual([node.id]);
    expect(before.inventory).toEqual([]);
    expect(before.gatheredResourceIds).toBeUndefined();
  });
  it('rejects distant, blocked and unknown nodes', () => {
    expect(() => gatherResource(state(), gameCatalog, node.id, SPAWN_POINT, generate)).toThrow();
    expect(() => gatherResource(state(), gameCatalog, node.id, { x: 125, y: 110 }, generate)).toThrow();
    expect(() => gatherResource(state(), gameCatalog, 'resource.unknown', node, generate)).toThrow();
  });
  it('accepts a walkable point on the interaction boundary', () => {
    expect(gatherResource(state(), gameCatalog, node.id, { x: node.x + GATHER_RANGE, y: node.y }, generate).gatheredResourceIds).toEqual([node.id]);
  });
  it('preserves depletion after save and rejects repeat gathering', () => {
    const after = gatherResource(state(), gameCatalog, node.id, node, generate);
    const decoded = decodeSave(encodeSave(after, gameCatalog, '2026-01-01T00:00:00.000Z'), gameCatalog);
    expect(decoded.ok).toBe(true);
    if (!decoded.ok) throw new Error('Invalid test save');
    expect(decoded.envelope.state).toEqual(after);
    expect(() => gatherResource(decoded.envelope.state, gameCatalog, node.id, node, generate)).toThrow('已採集');
  });
  it('rejects other eras and duplicate or malformed saved markers', () => {
    const before = state();
    expect(() => gatherResource({ ...before, civilization: { currentEra: 'ancient', unlockedEraIds: ['primitive', 'ancient'] } }, gameCatalog, node.id, node, generate)).toThrow();
    for (const ids of [[node.id, node.id], ['bad']]) {
      expect(() => encodeSave({ ...before, gatheredResourceIds: ids }, gameCatalog, '2026-01-01T00:00:00.000Z')).toThrow();
    }
  });
});

describe('primitive forage additions',()=>{
  it('preserves berry identity and collects fern shoots into persistent discovery history',()=>{
    const before=state();
    expect(gameCatalog.items.get('item.berries')?.name).toBe('遠骨漿果');
    const fern=primitiveResources.find(n=>n.itemId==='item.fern_shoot')!;
    expect(fern).toMatchObject({quantity:3,label:'蕨類嫩芽',kind:'fern'});
    expect(gameCatalog.items.get(fern.itemId)).toMatchObject({category:'material',maxStack:99});
    const next=gatherResource(before,gameCatalog,fern.id,fern,generate);
    expect(next.inventory[0]).toMatchObject({definitionId:fern.itemId,quantity:3,rarity:'common'});
    expect(next.discoveredItems).toContainEqual({definitionId:fern.itemId,rarity:'common'});
    expect(()=>gatherResource(next,gameCatalog,fern.id,fern,generate)).toThrow();
    const decoded=decodeSave(encodeSave(next,gameCatalog,'2026-01-01T00:00:00.000Z'),gameCatalog);
    expect(decoded).toMatchObject({ok:true,envelope:{state:next}});
  });
});
