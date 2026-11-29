import type { Catalog } from '../model/catalog';
import type { GameState } from '../model/gameState';
import { decodeSave, encodeSave, type SaveEnvelope, type SaveErrorCode } from './codec';
import type { SaveRepository } from './repository';

export type SaveSlot =
  | { readonly kind: 'empty'; readonly raw: null }
  | { readonly kind: 'valid'; readonly raw: string; readonly envelope: SaveEnvelope; readonly migrated: boolean }
  | { readonly kind: 'invalid'; readonly raw: string; readonly code: SaveErrorCode; readonly detail: string };

export class SaveConflictError extends Error {
  constructor() {
    super('存檔已被其他分頁變更，請重新讀取後再操作。');
    this.name = 'SaveConflictError';
  }
}

export class SaveService {
  constructor(
    private readonly repository: SaveRepository,
    private readonly catalog: Catalog,
    private readonly now: () => string = () => new Date().toISOString(),
  ) {}

  async load(): Promise<SaveSlot> {
    const raw = await this.repository.read();
    if (raw === null) return { kind: 'empty', raw };
    const result = decodeSave(raw, this.catalog);
    return result.ok
      ? { kind: 'valid', raw, envelope: result.envelope, migrated: result.migrated }
      : { kind: 'invalid', raw, code: result.code, detail: result.detail };
  }

  /** Commit a gameplay state change (autosave) or manually save the same state.
   * Do not update the UI's committed state until this resolves.
   */
  async commitState(state: GameState, previous: SaveSlot): Promise<Extract<SaveSlot, { kind: 'valid' }>> {
    if (previous.kind === 'invalid') throw new Error('Cannot overwrite invalid save without explicit import');
    return this.write(state, previous.raw);
  }

  /** Caller must obtain explicit permission before replacing an existing slot. */
  async importSave(raw: string, previous: SaveSlot): Promise<Extract<SaveSlot, { kind: 'valid' }>> {
    const result = decodeSave(raw, this.catalog);
    if (!result.ok) throw new Error(result.code + ': ' + result.detail);
    return this.write(result.envelope.state, previous.raw);
  }

  /** Explicitly confirmed local reset; compare against the last loaded record. */
  async resetCharacter(previous: Extract<SaveSlot, { kind: 'valid' }>): Promise<SaveSlot> {
    if (!(await this.repository.replace(previous.raw, null))) throw new SaveConflictError();
    return { kind: 'empty', raw: null };
  }

  private async write(state: GameState, expected: string | null): Promise<Extract<SaveSlot, { kind: 'valid' }>> {
    const raw = encodeSave(state, this.catalog, this.now());
    const decoded = decodeSave(raw, this.catalog);
    if (!decoded.ok) throw new Error(decoded.code);
    if (!(await this.repository.replace(expected, raw))) throw new SaveConflictError();
    return { kind: 'valid', raw, envelope: decoded.envelope, migrated: false };
  }
}
