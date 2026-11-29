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
        <p className="muted">即時攻擊、閃避與熟練度開發預覽</p>
      </div>
      <Panel>
        <span className="preview-tag">探索結算測試 · 物資暫存在探索背包</span>
        {slot?.kind === 'valid' && slot.envelope.state.civilization.currentEra === 'primitive' ? (
          <GameViewport key={slot.envelope.state.character.id} playerName={slot.envelope.state.character.name} save={save} />
        ) : save.busy ? <p role="status">讀取角色中…</p> : slot?.kind === 'valid' ? (
          <p>目前僅開放原始時代探索場景。</p>
        ) : slot?.kind === 'empty' ? (
          <><p>請先建立角色，再進入探索場景。</p><a href={routeHref('character')}>建立角色</a></>
        ) : <><p>無法讀取角色，請先處理存檔。</p><a href={routeHref('settings')}>前往設定</a></>}
        <p className="muted">迅猛龍變橘色時開始蓄力，進度條接近填滿時閃避。成功撤離保留全部物資，戰敗保留每種物資的一半（向下取整），熟練度全部保留。請結算後返回據點。</p>
        {slot?.kind !== 'valid' || slot.envelope.state.civilization.currentEra !== 'primitive' ? <a className="explore-return" href={routeHref('home')}>← 返回據點</a> : null}
        <a className="explore-return" href={routeHref('home')}>← 返回據點</a>
      </Panel>
    </div>
  );
}
