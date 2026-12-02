import type {ItemInstance} from '../model/item';
import { discoveries, craftedDiscoveries } from '../codex/discovery';
import { normalizeMastery } from '../progression/mastery';
import type { Catalog } from '../model/catalog';
import type { GameState } from '../model/gameState';
import { validateGameState } from '../validation/gameState';
import { isRecord } from '../validation/primitives';

export const SAVE_FORMAT = 'project-epoch';
export const SAVE_VERSION = 2;
export const MAX_SAVE_BYTES = 1024 * 1024;

export interface SaveEnvelope {
  readonly format: typeof SAVE_FORMAT;
  readonly schemaVersion: typeof SAVE_VERSION;
  readonly savedAt: string;
  readonly state: GameState;
}

export type SaveErrorCode = 'too_large' | 'invalid_json' | 'invalid_format' | 'unsupported_version' | 'invalid_state';
export type DecodeResult =
  | { readonly ok: true; readonly envelope: SaveEnvelope; readonly migrated: boolean }
  | { readonly ok: false; readonly code: SaveErrorCode; readonly detail: string };

function failure(code: SaveErrorCode, detail: string): DecodeResult {
  return { ok: false, code, detail };
}

function validTimestamp(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString() === value;
}

function projectItem(item:ItemInstance):ItemInstance {
  return {
      id: item.id,
      definitionId: item.definitionId,
      quantity: item.quantity,
      rarity: item.rarity,
      ...(item.workmanship===undefined?{}:{workmanship:{grade:item.workmanship.grade,...(item.workmanship.defect===undefined?{}:{defect:item.workmanship.defect})}}),
      ...(item.customName === undefined ? {} : { customName: item.customName }),
      ...(item.craftedBy === undefined ? {} : { craftedBy: item.craftedBy }),
      effects: item.effects.map((effect) => ({ kind: effect.kind, value: effect.value })),
  };
}

/** Accept only declared versioned envelopes; v1 is a synthetic migration fixture. */
export function decodeSave(raw: string, catalog: Catalog): DecodeResult {
  if (raw.length > MAX_SAVE_BYTES || new TextEncoder().encode(raw).length > MAX_SAVE_BYTES) {
    return failure('too_large', 'Save exceeds 1 MiB');
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw) as unknown;
  } catch {
    return failure('invalid_json', 'Invalid JSON');
  }
  if (!isRecord(parsed) || parsed.format !== SAVE_FORMAT || !validTimestamp(parsed.savedAt)) {
    return failure('invalid_format', 'Invalid save envelope');
  }
  if (parsed.schemaVersion !== 1 && parsed.schemaVersion !== SAVE_VERSION) {
    return failure('unsupported_version', 'Unsupported save schema version');
  }
  const migrated = parsed.schemaVersion === 1;
  const state = migrated ? parsed.gameState : parsed.state;
  const issues = validateGameState(state, catalog);
  if (issues.length) return failure('invalid_state', issues[0]?.path ?? '$');
  // Validation above checks every declared field after JSON parsing.
  // Project to the known contract so unknown extension fields are not persisted.
  const valid = state as GameState;
  const history=discoveries(valid),crafted=craftedDiscoveries(valid);
  const normalized: GameState = {
    character: {
      id: valid.character.id,
      name: valid.character.name,
      level: valid.character.level,
      experience: valid.character.experience,
      ...(valid.character.appearance === undefined ? {} : { appearance: { outfitId: valid.character.appearance.outfitId } }),
      ...(valid.character.backpackTier === undefined ? {} : {backpackTier:valid.character.backpackTier}),
      ...(valid.character.mastery === undefined ? {} : { mastery: normalizeMastery(valid.character.mastery) }),
      ...(valid.character.masteryPractice === undefined ? {} : { masteryPractice: normalizeMastery(valid.character.masteryPractice) }),
      stats: {
        maxHealth: valid.character.stats.maxHealth,
        health: valid.character.stats.health,
        attack: valid.character.stats.attack,
        defense: valid.character.stats.defense,
      },
    },
    civilization: {
      currentEra: valid.civilization.currentEra,
      unlockedEraIds: [...valid.civilization.unlockedEraIds],
    },
    inventory: valid.inventory.map(projectItem),
    ...(valid.shopLayout===undefined?{}:{shopLayout:valid.shopLayout.map(p=>({item:projectItem(p.item),x:p.x,y:p.y,rotation:p.rotation}))}),
    ...(valid.shopStarterClaimed===true?{shopStarterClaimed:true as const}:{}),
    knownRecipeIds: [...valid.knownRecipeIds],
    currency: valid.currency,
    ...(valid.quickbarIds===undefined?{}:{quickbarIds:[...valid.quickbarIds]}),
    ...(valid.pinnedQuestIds===undefined?{}:{pinnedQuestIds:[...valid.pinnedQuestIds]}),
    ...(valid.chapterOneEndingId===undefined?{}:{chapterOneEndingId:valid.chapterOneEndingId}),
    ...(valid.researchedTechIds===undefined?{}:{researchedTechIds:[...valid.researchedTechIds]}),
    ...(valid.quests===undefined?{}:{quests:valid.quests.map(p=>({id:p.id,status:p.status}))}),
    ...(valid.npcDialogue===undefined?{}:{npcDialogue:valid.npcDialogue.map(p=>({npcId:p.npcId,nodeId:p.nodeId,seenChoices:[...p.seenChoices],completed:p.completed,...(p.hiddenAttempts===undefined?{}:{hiddenAttempts:[...p.hiddenAttempts]}),...(p.hiddenUnlocked===true?{hiddenUnlocked:true as const}:{})}))}),
    ...(valid.npcPurchased===undefined?{}:{npcPurchased:{...valid.npcPurchased}}),
    ...(valid.smithingXp===undefined?{}:{smithingXp:valid.smithingXp}),
    ...(history.length || valid.discoveredItems !== undefined ? { discoveredItems: history } : {}),
    ...(crafted.length || valid.craftedItems !== undefined ? { craftedItems: crafted } : {}),
    ...(valid.gatheredResourceIds === undefined ? {} : { gatheredResourceIds: [...valid.gatheredResourceIds] }),
    ...(valid.previewSuppliesClaimed === true ? { previewSuppliesClaimed: true as const } : {}),
  };
  return {
    ok: true,
    migrated,
    envelope: { format: SAVE_FORMAT, schemaVersion: SAVE_VERSION, savedAt: parsed.savedAt, state: normalized },
  };
}

export function encodeSave(state: GameState, catalog: Catalog, savedAt: string): string {
  const issues = validateGameState(state, catalog);
  if (issues.length) throw new Error('Invalid game state: ' + issues[0]?.path);
  const raw = JSON.stringify({ format: SAVE_FORMAT, schemaVersion: SAVE_VERSION, savedAt, state });
  const result = decodeSave(raw, catalog);
  if (!result.ok) throw new Error(result.code + ': ' + result.detail);
  return JSON.stringify(result.envelope);
}
