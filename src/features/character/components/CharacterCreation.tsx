import { useState, type FormEvent } from 'react';
import { Panel } from '../../../components/ui/Panel';
import { CHARACTER_NAME_LIMIT, normalizeCharacterName } from '../logic/createCharacter';

export function CharacterCreation({ busy, onCreate }: {
  busy: boolean;
  onCreate: (name: string) => Promise<void>;
}) {
  const [name, setName] = useState('');
  const [validation, setValidation] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    try {
      const normalized = normalizeCharacterName(name);
      setValidation('');
      await onCreate(normalized);
    } catch (reason) {
      setValidation(reason instanceof Error ? reason.message : '無法建立角色。');
    }
  }
  return (
    <Panel>
      <div className="character-create">
        <div className="character-avatar" aria-hidden="true">◈</div>
        <div className="character-intro">
          <span className="eyebrow">NEW JOURNEY / ERA 01</span>
          <h2>你是誰，旅人？</h2>
          <p className="muted">從原始時代開始，留下屬於你的文明紀錄。</p>
          <p className="muted">目前外觀使用暫時符號，正式裝扮將於後續加入。</p>
        </div>
      </div>
      <form className="character-form" onSubmit={(event) => void submit(event)}>
        <label htmlFor="character-name">角色名稱</label>
        <input id="character-name" value={name} onChange={(event) => { setName(event.target.value); setValidation(''); }}
          disabled={busy} autoComplete="off" placeholder="輸入你的角色名稱" aria-describedby="character-name-help"
          aria-invalid={Boolean(validation)} required />
        <small id="character-name-help" className="muted">{Array.from(name.trim().normalize('NFC')).length} / {CHARACTER_NAME_LIMIT} 字元</small>
        {validation && <p role="alert" className="save-error">{validation}</p>}
        <button type="submit" className="character-primary" disabled={busy || !name.trim()}>建立角色，開始旅程</button>
      </form>
    </Panel>
  );
}
