import { describe, expect, it } from 'vitest';
import { createCharacterState, normalizeCharacterName } from '../src/features/character/logic/createCharacter';
import { validateGameState } from '../src/core/validation/gameState';
import { decodeSave, encodeSave } from '../src/core/save/codec';
import { createInitialGameState } from '../src/core/model/gameState';
import { gameCatalog } from '../src/data/catalog';

const uuid = '12345678-1234-4123-8123-123456789abc';
const make = (name = '旅人') => createCharacterState(name, () => uuid);
const time = '2026-01-01T00:00:00.000Z';

describe('character creation', () => {
  it('normalizes whitespace and Unicode', () => {
    expect(normalizeCharacterName('  旅人  ')).toBe('旅人');
    expect(normalizeCharacterName('e\u0301')).toBe('é');
  });
  it.each(['', ' ', '旅'.repeat(49), 'a\n b', 'a\u200b'])('rejects invalid name %j', (name) => {
    expect(() => normalizeCharacterName(name)).toThrow();
  });
  it('accepts 48 Unicode code points', () => {
    expect(normalizeCharacterName('🌸'.repeat(48))).toHaveLength(96);
  });
  it('creates valid primitive state and reserved appearance', () => {
    const state = make();
    expect(state.character.id).toBe('player.' + uuid);
    expect(state.character.stats).toEqual({ maxHealth: 100, health: 100, attack: 5, defense: 0 });
    expect(state.character.appearance).toEqual({ outfitId: 'outfit.primitive_default' });
    expect(state.civilization.currentEra).toBe('primitive');
    expect(validateGameState(state, gameCatalog)).toEqual([]);
  });
  it('rejects malformed generated IDs', () => {
    expect(() => createCharacterState('旅人', () => 'bad')).toThrow();
  });
  it('supports distinct local IDs', () => {
    expect(make().character.id).not.toBe(createCharacterState('旅人', () => '12345678-1234-4123-8123-123456789abd').character.id);
  });
  it('persists appearance through the save codec', () => {
    const state = make();
    const result = decodeSave(encodeSave(state, gameCatalog, time), gameCatalog);
    expect(result).toMatchObject({ ok: true, envelope: { state } });
  });
  it('continues to accept old saves without appearance', () => {
    const state = createInitialGameState('player.local_preview', '旅人');
    expect(decodeSave(encodeSave(state, gameCatalog, time), gameCatalog)).toMatchObject({ ok: true, envelope: { state } });
  });
  it('rejects invalid appearance shape', () => {
    const state = make();
    const issues = validateGameState({ ...state, character: { ...state.character, appearance: { outfitId: 'wrong' } } }, gameCatalog);
    expect(issues.map((issue) => issue.path)).toContain('character.appearance');
  });
});
