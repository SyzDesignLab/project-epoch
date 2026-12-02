import {releaseChannel} from '../core/release/channel';
import {OnlineAccountPanel} from '../features/account/OnlineAccountPanel';
import {LocalProfilePanel} from '../features/account/LocalProfilePanel';
import { ResetCharacterPanel } from '../features/save/components/ResetCharacterPanel';
import { Panel } from '../components/ui/Panel';
import type { useLocalSave } from '../features/save/useLocalSave';
import { SAVE_VERSION } from '../core/save/codec';
import { gameCatalog } from '../data/catalog';

export function SettingsPage({ save,profileId='primary',switchProfile }: { save: ReturnType<typeof useLocalSave>;profileId?:string;switchProfile?:(id:string)=>void }) {
  const { slot, busy, error, message } = save;
  return (
    <div className="page-stack">
      <div className="page-heading">
        <span className="eyebrow">SYSTEM / SETTINGS</span>
        <h1>設定與存檔</h1>
        <p className="muted">本機訪客獨立存檔 · 不含雲端同步</p>
      </div>
      {switchProfile&&<LocalProfilePanel active={profileId} busy={busy} onSwitch={switchProfile}/>}
      <OnlineAccountPanel/>
      {releaseChannel==='dev'&&<Panel><h2>開發工具</h2><a className="action-link" href="#/eve-lab">EVE 美術與動畫測試室</a></Panel>}
      <Panel>
        <h2>遊戲進度</h2>
        <p className="muted">角色建立請至角色頁；此處提供存檔管理。</p>
        {busy && <p role="status">處理中…</p>}
        {!slot && !busy && <p>尚未取得儲存狀態，請重新讀取。</p>}
        {slot?.kind === 'empty' && <p>目前沒有本機存檔。</p>}
        {slot?.kind === 'invalid' && (
          <p role="alert">存檔無法讀取（{slot.code}：{slot.detail}）。原檔已保留，可先匯出備份再匯入有效存檔。</p>
        )}
        {slot?.kind === 'valid' && (
          <>
            <dl className="save-details">
              <dt>角色</dt><dd>{slot.envelope.state.character.name}</dd>
              <dt>時代</dt><dd>{gameCatalog.eras.get(slot.envelope.state.civilization.currentEra)?.name}</dd>
              <dt>等級</dt><dd>{slot.envelope.state.character.level}</dd>
              <dt>存檔版本</dt><dd>{SAVE_VERSION}</dd>
              <dt>上次儲存（UTC）</dt><dd>{slot.envelope.savedAt}</dd>
            </dl>
            {slot.migrated && <p>已在記憶體轉換舊格式；手動存檔可保存新格式。</p>}
          </>
        )}
        <div className="save-actions">
          {slot?.kind === 'empty' && <a className="action-link" href="#/character">建立角色</a>}
          <button disabled={busy || slot?.kind !== 'valid'} onClick={save.manualSave}>手動存檔</button>
          <button disabled={busy} onClick={save.reload}>重新讀取</button>
          <button disabled={busy || !slot || slot.kind === 'empty'} onClick={save.exportFile}>
            {slot?.kind === 'invalid' ? '匯出原始備份' : '匯出存檔'}
          </button>
        </div>
        <label className="save-import">
          匯入 JSON 備份
          <input type="file" accept=".json,application/json" disabled={busy || !slot}
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = '';
              if (file) void save.importFile(file);
            }}
          />
        </label>
        {error && <p role="alert" className="save-error">{error}</p>}
        {message && <p role="status">{message}</p>}
        <p className="muted">瀏覽器清除網站資料、無痕模式或裝置故障可能造成存檔遺失，請定期匯出備份。離線存檔不代表可信的線上交易資產。</p>
      </Panel>
      <ResetCharacterPanel key={slot?.kind === 'valid' ? slot.envelope.state.character.id : 'empty'} save={save} />
    </div>
  );
}
