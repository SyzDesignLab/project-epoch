import { useState } from 'react';
import { Panel } from '../components/ui/Panel';
import { ItemIcon } from '../components/ui/ItemIcon';
import { routeHref } from '../app/navigation';
import { gameCatalog } from '../data/catalog';
import type { GameState } from '../core/model/gameState';
import { codexEntries, filterCodex, codexTabs, type CodexTab } from '../core/codex/entries';
import { claimResinPreview } from '../core/codex/preview';
import { categoryIcons, categoryLabels, rarityLabels } from '../features/inventory/logic/presentation';
import type { useLocalSave } from '../features/save/useLocalSave';

const tabLabels:Record<CodexTab,string>={materials:'物資',weapons:'武器',equipment:'裝備',accessories:'飾品',furniture:'家具'};
function Codex({state,save}:{state:GameState;save:ReturnType<typeof useLocalSave>}){
  const [tab,setTab]=useState<CodexTab>('materials');
  const [category,setCategory]=useState('all');
  const [rarity,setRarity]=useState('all');
  const [query,setQuery]=useState('');
  const entries=codexEntries(state,gameCatalog);
  const visible=filterCodex(entries,tab,query,category,rarity);
  const total=entries.filter(e=>e.tab===tab);
  const resin=entries.find(e=>e.itemId==='item.resin');
  return <>
    <Panel><h2>原始時代 · 圖鑑測試</h2><p>樹脂 ×1：領取測試補給後才會收錄，丟棄後仍保留紀錄。</p>
      <button type="button" className="character-primary" disabled={save.busy||resin?.unlocked} onClick={()=>void save.mutateState(current=>claimResinPreview(current,gameCatalog),'樹脂已加入背包，圖鑑已解鎖。')}>{resin?.unlocked?'樹脂已解鎖':'領取樹脂 ×1（一次性測試）'}</button>
    </Panel>
    <Panel>
      <div className="recipe-filters" role="group" aria-label="圖鑑頁面">{codexTabs.map(value=><button type="button" key={value} aria-pressed={tab===value} onClick={()=>{setTab(value);setCategory('all');}}>{tabLabels[value]}</button>)}</div>
      <h2>{tabLabels[tab]} · {total.filter(e=>e.unlocked).length} / {total.length} 已解鎖</h2>
      <div className="inventory-filters">
        <label>搜尋物品<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="顯示名稱"/></label>
        <label>分類<select value={category} onChange={e=>setCategory(e.target.value)}><option value="all">全部分類</option>{Object.entries(categoryLabels).filter(([key])=>key!=='blueprint').map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
        <label>稀有度<select value={rarity} onChange={e=>setRarity(e.target.value)}><option value="all">全部稀有度</option>{Object.entries(rarityLabels).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
      </div>
      <p className="muted">圖鑑只收錄親手成功製造的成品，以及曾取得的天然物資與目前無配方的家具等。圖紙不收錄；學習、購買成品不等於親手製造。已收錄紀錄永久保留。</p>
      {visible.length===0&&<p>此頁目前沒有符合條件的圖鑑項目。</p>}
      <div className="inventory-grid" aria-label="圖鑑物品">{visible.map(e=><div key={e.key} className={'inventory-slot codex-slot rarity-'+e.rarity+(e.unlocked?' codex-unlocked':' codex-locked')}>
        {e.hidden?<span className="codex-unknown" aria-hidden="true">?</span>:e.itemId&&<ItemIcon id={e.itemId} fallback={categoryIcons[e.category]} size={42}/>}
        <span className="item-name">{e.name}</span>
        <span className="item-rarity">{e.qualities.map(q=>rarityLabels[q]).join('、')}</span>
        {!e.hidden&&<span className="item-count">{e.unlocked?'已解鎖':'未解鎖'}</span>}
      </div>)}</div>
    </Panel>
  </>;
}
export function CodexPage({save}:{save:ReturnType<typeof useLocalSave>}){
  return <div className="page-stack"><div className="page-heading"><span className="eyebrow">SYSTEM / CODEX</span><h1>圖鑑</h1><p className="muted">收藏曾製造的成品與曾取得的非製造物品。</p></div>
    {save.busy&&<p role="status">讀取或儲存中…</p>}{save.error&&<p role="alert">{save.error}</p>}{save.message&&<p role="status">{save.message}</p>}
    {save.slot?.kind==='valid'?<Codex key={save.slot.envelope.state.character.id} state={save.slot.envelope.state} save={save}/>:!save.busy&&<Panel><p>請先建立角色或修復存檔。</p><a href={routeHref('character')}>角色</a><a href={routeHref('settings')}>設定</a></Panel>}
    {save.error&&<button type="button" disabled={save.busy} onClick={()=>void save.reload()}>重新讀取存檔</button>}
    <a href={routeHref('inventory')}>查看倉庫</a>
  </div>;
}
