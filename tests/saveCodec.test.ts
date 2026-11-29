import { describe, expect, it } from 'vitest';
import { createInitialGameState } from '../src/core/model/gameState';
import { decodeSave, encodeSave, MAX_SAVE_BYTES, SAVE_FORMAT, SAVE_VERSION } from '../src/core/save/codec';
import { gameCatalog } from '../src/data/catalog';

const state = createInitialGameState('player.test', '旅人');
const savedAt = '2026-01-01T00:00:00.000Z';
const envelope = { format: SAVE_FORMAT, schemaVersion: SAVE_VERSION, savedAt, state };
const decode = (value: unknown) => decodeSave(JSON.stringify(value), gameCatalog);

describe('save codec', () => {
  it('round trips current format', () => {
    expect(decodeSave(encodeSave(state, gameCatalog, savedAt), gameCatalog)).toEqual({ ok: true, migrated: false, envelope });
  });
  it('migrates synthetic v1 without mutating the source', () => {
    expect(decode({ format: SAVE_FORMAT, schemaVersion: 1, savedAt, gameState: state })).toEqual({ ok: true, migrated: true, envelope });
  });
  it('rejects malformed JSON', () => {
    expect(decodeSave('{', gameCatalog)).toMatchObject({ ok: false, code: 'invalid_json' });
  });
  it('rejects unsupported version', () => {
    expect(decode({ ...envelope, schemaVersion: 99 })).toMatchObject({ ok: false, code: 'unsupported_version' });
  });
  it('rejects wrong format and timestamp', () => {
    expect(decode({ ...envelope, format: 'other' })).toMatchObject({ ok: false, code: 'invalid_format' });
    expect(decode({ ...envelope, savedAt: 'today' })).toMatchObject({ ok: false, code: 'invalid_format' });
  });
  it('rejects invalid state including migrated data', () => {
    expect(decode({ ...envelope, state: { ...state, currency: -1 } })).toMatchObject({ ok: false, code: 'invalid_state' });
    expect(decode({ format: SAVE_FORMAT, schemaVersion: 1, savedAt, gameState: null })).toMatchObject({ ok: false, code: 'invalid_state' });
  });
  it('rejects oversized ASCII and multibyte inputs', () => {
    expect(decodeSave('a'.repeat(MAX_SAVE_BYTES + 1), gameCatalog)).toMatchObject({ ok: false, code: 'too_large' });
    expect(decodeSave('旅'.repeat(Math.floor(MAX_SAVE_BYTES / 3) + 1), gameCatalog)).toMatchObject({ ok: false, code: 'too_large' });
  });
  it('strips unknown fields and preserves declared fields', () => {
    expect(decode({ ...envelope, state: { ...state, secret: 'ignore', character: { ...state.character, extra: true } } })).toEqual({ ok: true, migrated: false, envelope });
  });
  it('does not encode invalid state', () => {
    expect(() => encodeSave({ ...state, currency: -1 }, gameCatalog, savedAt)).toThrow();
  });
});
