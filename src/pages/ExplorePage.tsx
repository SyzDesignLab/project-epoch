import { Panel } from '../components/ui/Panel';
import { GameViewport } from '../features/explore/components/GameViewport';
import { routeHref } from '../app/navigation';
import { isPlayableEra } from '../core/civilization/operations';
import { gameCatalog } from '../data/catalog';
import type { useLocalSave } from '../features/save/useLocalSave';

export function ExplorePage({ save }: { save: ReturnType<typeof useLocalSave> }) {
  const slot=save.slot;
  const state=slot?.kind==='valid'?slot.envelope.state:undefined;
  const era=state?.civilization.currentEra;
  const playable=era!==undefined&&isPlayableEra(era)?era:undefined;
  return <div className="page-stack exploration-page">
    <div className="page-heading">
      <span className="eyebrow">SYSTEM / EXPLORATION</span>
      <h1>{era?gameCatalog.eras.get(era)?.name:'探索'} · 探索場景</h1>
      <p className="muted">{playable==='ancient'?'古文明遺跡 · 隨機測試地圖':playable==='primitive'?'隨機白堊紀森林 · 每次進入生成新地圖':'場景開放狀態'}</p>
    </div>
    <Panel>
      {state&&playable?<><span className="preview-tag">隨機地圖測試 · 物資暫存在探索背包</span>
        <GameViewport key={state.character.id+':'+playable} playerName={state.character.name} era={playable} save={save}/>
        <p className="muted">敵人變橘色時開始蓄力，進度條接近填滿時閃避。撤離保留全部物資，戰敗保留各物資一半（向下取整），熟練度全部保留。請結算後返回據點。</p>
      </>:save.busy?<p role="status">讀取角色中…</p>:state?<><p>此時代場景尚未開放，請返回紀元通道切換至已開放時代。</p><a href={routeHref('civilization')}>紀元通道</a></>:slot?.kind==='empty'?<><p>請先建立角色，再進入探索場景。</p><a href={routeHref('character')}>建立角色</a></>:<><p>無法讀取角色，請先處理存檔。</p><a href={routeHref('settings')}>前往設定</a></>}
      {(!state||!playable)&&<a className="explore-return" href={routeHref('home')}>← 返回據點</a>}
    </Panel>
  </div>;
}
