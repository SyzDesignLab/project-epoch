import type { ItemDefinitionId } from '../core/model/ids';
import type { WorldPoint } from '../game/config/dimensions';

export type ResourceNodeId = `resource.${string}`;
export interface ResourceNode extends WorldPoint {
  readonly id: ResourceNodeId;
  readonly itemId: ItemDefinitionId;
  readonly quantity: number;
  readonly label: string;
  readonly kind: 'wood' | 'stone' | 'fiber';
}

export const GATHER_RANGE = 70;
export const primitiveResources: readonly ResourceNode[] = [
  { id: 'resource.primitive_wood_1', x: 250, y: 160, itemId: 'item.wood', quantity: 3, label: '木材', kind: 'wood' },
  { id: 'resource.primitive_wood_2', x: 710, y: 355, itemId: 'item.wood', quantity: 3, label: '木材', kind: 'wood' },
  { id: 'resource.primitive_stone_1', x: 420, y: 100, itemId: 'item.stone', quantity: 4, label: '石頭', kind: 'stone' },
  { id: 'resource.primitive_stone_2', x: 590, y: 435, itemId: 'item.stone', quantity: 4, label: '石頭', kind: 'stone' },
  { id: 'resource.primitive_fiber_1', x: 300, y: 320, itemId: 'item.fiber', quantity: 3, label: '植物纖維', kind: 'fiber' },
  { id: 'resource.primitive_fiber_2', x: 680, y: 180, itemId: 'item.fiber', quantity: 3, label: '植物纖維', kind: 'fiber' },
];
