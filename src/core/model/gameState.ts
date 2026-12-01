import type { EndingId } from './ending';
import type { QuestProgress } from './quest';
import type { DialogueProgress } from './dialogue';
import type { PlacedDecoration } from './decoration';
import type { Discovery } from '../codex/discovery';
import type { Character } from './character';
import type { CivilizationProgress } from './civilization';
import type { PlayerId, RecipeId, ItemDefinitionId } from './ids';
import type { ItemInstance } from './item';

export interface GameState {
  readonly character: Character;
  readonly civilization: CivilizationProgress;
  readonly inventory: readonly ItemInstance[];
  readonly knownRecipeIds: readonly RecipeId[];
  readonly discoveredItems?: readonly Discovery[];
  readonly craftedItems?: readonly Discovery[];
  readonly smithingXp?: number;
  readonly npcPurchased?: Readonly<Record<string,number>>;
  readonly shopLayout?: readonly PlacedDecoration[];
  readonly shopStarterClaimed?: true;
  readonly npcDialogue?: readonly DialogueProgress[];
  readonly quests?:readonly QuestProgress[];
  readonly researchedTechIds?:readonly string[];
  readonly chapterOneEndingId?: EndingId;
  readonly quickbarIds?: readonly (ItemDefinitionId|null)[];
  readonly pinnedQuestIds?: readonly string[];
  readonly currency: number;
  readonly previewSuppliesClaimed?: true;
  readonly gatheredResourceIds?: readonly string[];
}

/** Provisional initial data; no persistence, combat or progression behavior. */
export function createInitialGameState(id: PlayerId, name: string): GameState {
  return {
    character: {
      id, name, level: 1, experience: 0,
      stats: { maxHealth: 100, health: 100, attack: 5, defense: 0 },
    },
    civilization: { currentEra: 'primitive', unlockedEraIds: ['primitive'] },
    inventory: [],
    knownRecipeIds: [],
    currency: 0,
  };
}
