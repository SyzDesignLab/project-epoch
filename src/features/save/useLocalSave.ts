import { useEffect, useMemo, useRef, useState } from 'react';
import { createCharacterState } from '../character/logic/createCharacter';
import type { GameState } from '../../core/model/gameState';
import { MAX_SAVE_BYTES } from '../../core/save/codec';
import { SaveService, type SaveSlot } from '../../core/save/service';
import { gameCatalog } from '../../data/catalog';
import { IndexedDbSaveRepository } from '../../services/save/indexedDbRepository';

export function useLocalSave(profileId='primary') {
  const service=useMemo(()=>new SaveService(new IndexedDbSaveRepository(undefined,undefined,profileId),gameCatalog),[profileId]);
  const [slot, setSlot] = useState<SaveSlot | null>(null);
  const [busy, setBusy] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const running = useRef(true);

  useEffect(() => {
    let active = true;
    void service.load().then(
      (result) => { if (active) setSlot(result); },
      (reason: unknown) => { if (active) setError(String(reason)); },
    ).finally(() => {
      if (active) { running.current = false; setBusy(false); }
    });
    return () => { active = false; };
  }, [service]);

  async function run(action: () => Promise<SaveSlot>, success: string) {
    if (running.current) return false;
    running.current = true;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      setSlot(await action());
      setMessage(success);
      return true;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : String(reason));
      return false;
    } finally {
      running.current = false;
      setBusy(false);
    }
  }

  function reload() {
    return run(() => service.load(), '已重新讀取本機存檔。');
  }

  function commitState(state: GameState, success = '已自動存檔。') {
    if (!slot || slot.kind === 'invalid') return;
    return run(() => service.commitState(state, slot), success);
  }

  async function mutateState(transform: (state: GameState) => GameState, success: string, onCommitted?: () => void): Promise<void> {
    if (slot?.kind !== 'valid' || running.current) return;
    if (await run(() => service.commitState(transform(slot.envelope.state), slot), success)) onCommitted?.();
  }

  async function createCharacter(name: string): Promise<void> {
    if (slot?.kind !== 'empty' || running.current) return;
    await run(() => service.commitState(createCharacterState(name), slot), '角色已建立並自動存檔。');
  }

  async function resetCharacter() {
    if (slot?.kind !== 'valid' || running.current) return;
    await run(() => service.resetCharacter(slot), '本機角色已刪除，可重新建立角色。');
  }

  function manualSave() {
    if (slot?.kind !== 'valid') return;
    return commitState(slot.envelope.state, '手動存檔成功。');
  }

  function importFile(file: File) {
    if (!slot || running.current) return;
    if (slot.kind !== 'empty' && !window.confirm('匯入將取代目前本機存檔。建議先匯出備份，確定繼續？')) return;
    return run(async () => {
      if (file.size > MAX_SAVE_BYTES) throw new Error('存檔超過 1 MiB');
      return service.importSave(await file.text(), slot);
    }, '匯入並儲存成功。');
  }

  function exportFile() {
    if (!slot || slot.kind === 'empty' || running.current) return;
    const url = URL.createObjectURL(new Blob([slot.raw], { type: 'application/json' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = slot.kind === 'invalid' ? 'epoch-recovery.json' : 'epoch-save.json';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return { slot, busy, message, error, reload, commitState, mutateState, createCharacter, resetCharacter, manualSave, importFile, exportFile };
}
