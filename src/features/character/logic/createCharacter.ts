import { createInitialGameState, type GameState } from '../../../core/model/gameState';
import type { PlayerId } from '../../../core/model/ids';
import { isName } from '../../../core/validation/primitives';

export const CHARACTER_NAME_LIMIT = 48;

export function normalizeCharacterName(input: string): string {
  const name = input.trim().normalize('NFC');
  if (!isName(name, CHARACTER_NAME_LIMIT) || /[\p{Cc}\p{Cf}]/u.test(name)) {
    throw new Error('角色名稱須為 1–48 個字元，不可包含控制字元。');
  }
  return name;
}

/** Local UUID is not a server-authenticated identity. */
export function createCharacterState(
  input: string,
  generateUuid: () => string = () => globalThis.crypto.randomUUID(),
): GameState {
  const name = normalizeCharacterName(input);
  const uuid = generateUuid().toLowerCase();
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(uuid)) {
    throw new Error('無法建立角色識別碼，請使用 HTTPS 或 localhost。');
  }
  const state = createInitialGameState(('player.' + uuid) as PlayerId, name);
  return { ...state, character: { ...state.character, appearance: { outfitId: 'outfit.primitive_default' } } };
}
