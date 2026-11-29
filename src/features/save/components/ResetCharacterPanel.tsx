import { useState } from 'react';
import { Panel } from '../../../components/ui/Panel';
import type { useLocalSave } from '../useLocalSave';

export function ResetCharacterPanel({ save }: { save: ReturnType<typeof useLocalSave> }) {
  const [confirming, setConfirming] = useState(false);
  const [typed, setTyped] = useState('');
  if (save.slot?.kind !== 'valid') return null;
  const name = save.slot.envelope.state.character.name;
  return (
    <Panel>
      <h2>重新開始</h2>
      <p>目前為本機訪客模式，沒有線上帳號或登出功能。刪除本機角色會清除目前角色、背包、文明與進度；建議先匯出 JSON 備份。</p>
      <div className="save-actions">
        <button type="button" disabled={save.busy} onClick={save.exportFile}>先匯出備份</button>
        <button type="button" className="reset-danger" disabled={save.busy} onClick={() => { setConfirming(true); setTyped(''); }}>刪除本機角色</button>
      </div>
      {confirming && (
        <div className="reset-confirm">
          <p>即將永久刪除「{name}」的本機存檔。輸入「刪除」確認。</p>
          <label>確認文字<input value={typed} disabled={save.busy} onChange={(event) => setTyped(event.target.value)} /></label>
          <div className="save-actions">
            <button disabled={save.busy} onClick={() => { setConfirming(false); setTyped(''); }}>取消</button>
            <button className="reset-danger" disabled={save.busy || typed !== '刪除'} onClick={() => {
              if (typed !== '刪除') return;
              void save.resetCharacter();
            }}>確認刪除並重新開始</button>
          </div>
        </div>
      )}
    </Panel>
  );
}
