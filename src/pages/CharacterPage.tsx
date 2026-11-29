import { Panel } from '../components/ui/Panel';
import type { useLocalSave } from '../features/save/useLocalSave';
import { CharacterCreation } from '../features/character/components/CharacterCreation';
import { CharacterProfile } from '../features/character/components/CharacterProfile';
import { routeHref } from '../app/navigation';

export function CharacterPage({ save }: { save: ReturnType<typeof useLocalSave> }) {
  const { slot, busy, error, message } = save;
  return (
    <div className="page-stack">
      <div className="page-heading">
        <span className="eyebrow">SYSTEM / CHARACTER</span>
        <h1>{slot?.kind === 'empty' ? '建立角色' : '角色檔案'}</h1>
      </div>
      {busy && <p role="status">讀取或儲存中…</p>}
      {slot?.kind === 'empty' && <CharacterCreation busy={busy} onCreate={save.createCharacter} />}
      {slot?.kind === 'valid' && <CharacterProfile state={slot.envelope.state} />}
      {(!slot || slot.kind === 'invalid') && !busy && (
        <Panel><h2>無法載入角色</h2><p>既有存檔不會自動覆寫。請至設定頁重新讀取或備份還原。</p>
          <a href={routeHref('settings')}>前往設定</a></Panel>
      )}
      {error && <p role="alert" className="save-error">{error}</p>}
      {message && <p role="status">{message}</p>}
      {slot?.kind === 'valid' && <a className="action-link" href={routeHref('home')}>返回據點</a>}
    </div>
  );
}
