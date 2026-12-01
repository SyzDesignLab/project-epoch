import type { ItemDefinitionId } from '../core/model/ids';
import type { WorldPoint } from '../game/config/dimensions';

export type ResourceNodeId = `resource.${string}`;
export interface ResourceNode extends WorldPoint {
  readonly id: ResourceNodeId;
  readonly itemId: ItemDefinitionId;
  readonly quantity: number;
  readonly label: string;
  readonly kind: 'wood' | 'stone' | 'fiber' | 'flint' | 'clay' | 'berries' | 'fern';
}

export const GATHER_RANGE = 70;
export const primitiveResources: readonly ResourceNode[] = [
  { id: 'resource.primitive_wood_1', x: 250, y: 160, itemId: 'item.wood', quantity: 3, label: '遠古木', kind: 'wood' },
  { id: 'resource.primitive_wood_2', x: 710, y: 355, itemId: 'item.wood', quantity: 3, label: '遠古木', kind: 'wood' },
  { id: 'resource.primitive_stone_1', x: 420, y: 100, itemId: 'item.stone', quantity: 4, label: '石頭', kind: 'stone' },
  { id: 'resource.primitive_stone_2', x: 590, y: 435, itemId: 'item.stone', quantity: 4, label: '石頭', kind: 'stone' },
  { id: 'resource.primitive_fiber_1', x: 300, y: 320, itemId: 'item.fiber', quantity: 3, label: '植物纖維', kind: 'fiber' },
  { id: 'resource.primitive_fiber_2', x: 680, y: 180, itemId: 'item.fiber', quantity: 3, label: '植物纖維', kind: 'fiber' },
  { id: 'resource.primitive_flint_1', x: 480, y: 450, itemId: 'item.flint', quantity: 2, label: '燧石', kind: 'flint' },
  { id: 'resource.primitive_clay_1', x: 840, y: 265, itemId: 'item.clay', quantity: 3, label: '黏土', kind: 'clay' },
  { id: 'resource.primitive_berries_1', x: 120, y: 270, itemId: 'item.berries', quantity: 4, label: '遠骨漿果', kind: 'berries' },
  { id: 'resource.primitive_fern_1', x: 350, y: 430, itemId: 'item.fern_shoot', quantity: 3, label: '蕨類嫩芽', kind: 'fern' },
];
