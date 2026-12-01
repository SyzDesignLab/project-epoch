import type { GameState } from '../../core/model/gameState';
import type { Catalog } from '../../core/model/catalog';
import { addItems, createItemId, type ItemIdFactory } from '../../core/inventory/operations';
import { GATHER_RANGE, primitiveResources, type ResourceNode } from '../../data/resourceNodes';
import { LEGACY_BOUNDS,type WorldBounds,type WorldPoint } from '../config/dimensions';
import { primitiveObstacles, type Obstacle } from '../config/primitiveTerrain';
import { isWalkable } from './movement';

export function nearestResource(position: WorldPoint, gathered: readonly string[], resources: readonly ResourceNode[] = primitiveResources, obstacles: readonly Obstacle[] = primitiveObstacles,bounds:WorldBounds=LEGACY_BOUNDS): ResourceNode | undefined {
  if (!isWalkable(position, obstacles,bounds)) return undefined;
  let distance = GATHER_RANGE;
  let nearest: ResourceNode | undefined;
  for (const node of resources) {
    if (gathered.includes(node.id)) continue;
    const next = Math.hypot(position.x - node.x, position.y - node.y);
    if (next <= distance && (!nearest || next < distance)) { nearest = node; distance = next; }
  }
  return nearest;
}

/** Compute inventory grant and depletion together; caller commits one CAS save. */
export function gatherResource(state: GameState, catalog: Catalog, nodeId: string, position: WorldPoint, generate: ItemIdFactory = createItemId): GameState {
  const node = primitiveResources.find((entry) => entry.id === nodeId);
  if (!node) throw new Error('未知資源點。');
  if (state.civilization.currentEra !== 'primitive') throw new Error('目前僅支援原始時代採集。');
  if (state.gatheredResourceIds?.includes(nodeId)) throw new Error('這個資源點已採集。');
  if (!isWalkable(position) || Math.hypot(position.x - node.x, position.y - node.y) > GATHER_RANGE) {
    throw new Error('請靠近資源點後再採集。');
  }
  const next = addItems(state, catalog, { definitionId: node.itemId, quantity: node.quantity, rarity: 'common', effects: [] }, generate);
  return { ...next, gatheredResourceIds: [...(state.gatheredResourceIds ?? []), node.id] };
}

/** Preview renewal is explicit and only available once every current node is exhausted. */
export function renewPrimitiveResources(state: GameState): GameState {
  const current = new Set<string>(primitiveResources.map((node) => node.id));
  const gathered = state.gatheredResourceIds ?? [];
  if (state.civilization.currentEra !== 'primitive' || !primitiveResources.every((node) => gathered.includes(node.id))) {
    throw new Error('請先完成本區所有資源採集。');
  }
  return { ...state, gatheredResourceIds: gathered.filter((id) => !current.has(id)) };
}
