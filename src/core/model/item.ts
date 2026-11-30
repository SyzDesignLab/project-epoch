import type { EraId } from './civilization';
import type { ItemDefinitionId, ItemInstanceId, PlayerId, RecipeId } from './ids';

export const rarities = [
  'common', 'uncommon', 'rare', 'epic', 'legendary', 'anomaly',
] as const;
export type Rarity = (typeof rarities)[number];

export const effectKinds = ['attack', 'defense', 'heal', 'burn', 'durability'] as const;
export type EffectKind = (typeof effectKinds)[number];

export interface ItemEffect {
  readonly kind: EffectKind;
  readonly value: number;
}

interface BaseItemDefinition {
  readonly id: ItemDefinitionId;
  readonly name: string;
  readonly originEra: EraId;
  readonly requiredUseEra: EraId;
  readonly maxStack: number;
  /** Design eligibility only; never proof of server-side ownership. */
  readonly tradeable: boolean;
}

export type ItemDefinition = BaseItemDefinition & (
  | { readonly category: 'material' | 'consumable' | 'decoration' }
  | { readonly category: 'weapon' | 'armor' | 'tool' | 'accessory'; readonly baseEffects: readonly ItemEffect[] }
  | { readonly category: 'blueprint'; readonly recipeId: RecipeId }
);

export const workmanshipGrades=['rough','imperfect','flawless','masterwork'] as const;
export interface Workmanship { readonly grade:typeof workmanshipGrades[number]; readonly defect?:EffectKind }

export interface ItemInstance {
  readonly id: ItemInstanceId;
  readonly definitionId: ItemDefinitionId;
  readonly quantity: number;
  readonly rarity: Rarity;
  readonly workmanship?: Workmanship;
  readonly customName?: string;
  readonly craftedBy?: PlayerId;
  readonly effects: readonly ItemEffect[];
}
