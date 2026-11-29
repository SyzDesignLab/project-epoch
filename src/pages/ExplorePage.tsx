import { Panel } from '../components/ui/Panel';
import { GameViewport } from '../features/explore/components/GameViewport';
import { routeHref } from '../app/navigation';
import type { useLocalSave } from '../features/save/useLocalSave';

export function ExplorePage({ save }: { save: ReturnType<typeof useLocalSave> }) {
  const slot = save.slot;
  return (
    <div className="page-stack">
      <div className="page-heading">
        <span className="eyebrow">SYSTEM / EXPLORATION</span>
        <h1>原始時代 · 探索場景</h1>
        <p className="muted">Phaser 2D 移動與碰撞開發預覽</p>
      </div>
      <Panel>
        <span className="preview-tag">移動測試 · 尚未開放採集與戰鬥</span>
        {slot?.kind === 'valid' ? (
          <GameViewport key={slot.envelope.state.character.id} playerName={slot.envelope.state.character.name} />
        ) : save.busy ? <p role="status">讀取角色中…</p> : slot?.kind === 'empty' ? (
          <><p>請先建立角色，再進入探索場景。</p><a href={routeHref('character')}>建立角色</a></>
        ) : <><p>無法讀取角色，請先處理存檔。</p><a href={routeHref('settings')}>前往設定</a></>}
        <p>角色位置僅在此次場景中有效，重新進入從出生點開始。圖形為暫時測試素材。</p>
        <a className="action-link" href={routeHref('home')}>返回據點</a>
      </Panel>
    </div>
  );
}
