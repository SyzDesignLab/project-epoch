import {createPortal} from 'react-dom';
import {scanSample} from '../../../core/biosafety/edenEye';
import { ItemIcon } from '../../../components/ui/ItemIcon';
import { routeHref } from '../../../app/navigation';
import { gameCatalog } from '../../../data/catalog';
import { masteryKeys, type Mastery } from '../../../core/progression/mastery';
import { expeditionLoot, settlementLines, type Expedition, type Outcome } from '../../../game/systems/expedition';

const labels={running:'奔跑',attackSpeed:'攻擊速度',attackPower:'攻擊力',dodge:'閃避'};
export function ExpeditionPanel({ expedition, outcome, committed, busy, mastery, initial, settle, error, retry }: {
  expedition: Expedition; outcome: Outcome | null; committed: boolean; busy: boolean;
  mastery: Mastery; initial: Mastery; settle: () => void; error?:string|null; retry?:()=>void;
}) {
  const lines=outcome?settlementLines(expedition,outcome):expeditionLoot(expedition).map(line=>({...line,kept:line.quantity,lost:0}));
  const panel=<section className={'expedition-panel'+(outcome?' expedition-panel--settlement':'')} role={outcome?'dialog':undefined} aria-modal={outcome?true:undefined} aria-label={outcome?'探索結算':undefined}>
    <header className="settlement-header"><h2>{outcome?(outcome==='withdrawn'?'成功撤離':'探索戰敗'):'當次探索背包'}</h2>
    <small className="muted">地圖種子：{expedition.map.seed.toString(16).padStart(8,'0')}</small>
    <p className="muted">{outcome?(committed?'結算成功，保留物資與熟練度已保存。':'待結算：確認後一次保存物資及熟練度。'):'本次物資尚未進入永久背包，請先結算再離開。'}</p>
    </header><div className="settlement-scroll" tabIndex={outcome?0:undefined}>
    {outcome&&<div className="eden-terminal"><strong>EDEN EYE // 跨紀元回收審核</strong><small>依測試樣本清單判定；未授權樣本不得入庫。</small></div>}
    {lines.length===0?<p>尚無探索物資。</p>:<ul>{lines.map(line=><li key={line.id}><span className="item-art-row"><ItemIcon id={line.id} size={30} /><span>{gameCatalog.items.get(line.id)?.name??line.id} ×{line.quantity}{outcome?' · 保留 '+line.kept+' / 損失 '+line.lost+' · CLASS '+scanSample(line.id).level+(scanSample(line.id).authorized?' 允許回收':' 禁止回收'):''}</span></span></li>)}</ul>}
    {expedition.uncollectedLoot.length>0&&<div><h3>未收取戰利品（背包容量不足）</h3><ul>{expedition.uncollectedLoot.map(line=><li key={line.id}>{gameCatalog.items.get(line.id)?.name??line.id} ×{line.quantity}（未入包，不計入結算）</li>)}</ul></div>}
    {outcome&&<><h3>熟練度成長（全部保留）</h3><ul>{masteryKeys.map(key=><li key={key}>{labels[key]} +{Math.max(0,mastery[key]-initial[key])}</li>)}</ul>
      </>}
    </div>
    {outcome&&<footer className="settlement-actions">
      {error&&!committed&&<div className="settlement-error"><p role="alert">{error}</p>{retry&&<button type="button" disabled={busy} onClick={retry}>重新讀取存檔（保留待結算內容）</button>}</div>}
      {committed?<a className="explore-return" href={routeHref('home')}>← 返回據點</a>:<button type="button" className="character-primary" disabled={busy} onClick={settle}>{busy?'結算儲存中…':'確認結算並保存'}</button>}
    </footer>}
  </section>;
  return outcome?createPortal(<div className="settlement-overlay">{panel}</div>,document.body):panel;
}
