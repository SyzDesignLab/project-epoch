import { Panel } from '../components/ui/Panel';
import { GameViewport } from '../features/explore/components/GameViewport';
import { routeHref } from '../app/navigation';
import type { useLocalSave } from '../features/save/useLocalSave';

export function ExplorePage({ save }: { save: ReturnType<typeof useLocalSave> }) {
  const slot = save.slot;
  return (
    <div className="page-stack">
      <div className="page-heading">
        <a className="explore-return" href={routeHref('home')}>← 返回據點</a>
        <span className="eyebrow">SYSTEM / EXPLORATION</span>
        <h1>原始時代 · 探索場景</h1>
        <p className="muted">即時攻擊、閃避與熟練度開發預覽</p>
      </div>
      <Panel>
        <span className="preview-tag">戰鬥測試 · 尚未開放探索結算</span>
        {slot?.kind === 'valid' && slot.envelope.state.civilization.currentEra === 'primitive' ? (
          <GameViewport key={slot.envelope.state.character.id} playerName={slot.envelope.state.character.name} save={save} />
        ) : save.busy ? <p role="status">讀取角色中…</p> : slot?.kind === 'valid' ? (
          <p>目前僅開放原始時代探索場景。</p>
        ) : slot?.kind === 'empty' ? (
          <><p>請先建立角色，再進入探索場景。</p><a href={routeHref('character')}>建立角色</a></>
        ) : <><p>無法讀取角色，請先處理存檔。</p><a href={routeHref('settings')}>前往設定</a></>}
        <p className="muted">紅色圓形是幼年迅猛龍，靠近會追蹤並蓄力攻擊。戰鬥 HP 僅本次場景有效；離開前請手動保存熟練度。綠色大圓是地形障礙；彩色圖示是採集點。靠近會顯示資源詳情；本區全部採完後可手動更新資源，重新進入不會自動重生。角色位置離開場景後重置，已採集物品會保存。</p>
        <a className="explore-return" href={routeHref('home')}>← 返回據點</a>
      </Panel>
    </div>
  );
}
