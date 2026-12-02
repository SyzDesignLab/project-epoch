import {warehouseStackLimit} from '../../../core/inventory/limits';
import { useState } from 'react';
import { ItemIcon } from '../../../components/ui/ItemIcon';
import { Panel } from '../../../components/ui/Panel';
import type { GameState } from '../../../core/model/gameState';
import type { ItemInstanceId } from '../../../core/model/ids';
import { canStack, consolidateInventory, mergeStacks } from '../../../core/inventory/operations';
import { gameCatalog } from '../../../data/catalog';
import { previewSupplies } from '../../../data/previewSupplies';
import { claimPreviewSupplies } from '../logic/claimSupplies';
import { categoryIcons, categoryLabels, filterInventory, groupInventory, rarityLabels } from '../logic/presentation';
import {ItemScanPopover,useItemScanPopover} from './ItemScanPopover';
import { ItemActionDialog } from './ItemActionDialog';

import { useStackDrag } from './useStackDrag';

const PAGE_SIZE = 24;
type Mutate = (transform: (state: GameState) => GameState, success: string) => Promise<void>;

export function InventoryPanel({ state, busy, error, message, mutate }: { state: GameState; busy: boolean; error: string; message: string; mutate: Mutate }) {
  const popover=useItemScanPopover();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [rarity, setRarity] = useState('all');
  const [page, setPage] = useState(0);
  const [selectedId, setSelectedId] = useState<ItemInstanceId | null>(null);
  const [mergeMode, setMergeMode] = useState(false);
  const [mergeSource, setMergeSource] = useState<ItemInstanceId | null>(null);
  function merge(source: ItemInstanceId, target: ItemInstanceId) {
    setMergeSource(null); setMergeMode(false);
    void mutate((current) => mergeStacks(current, gameCatalog, source, target), '指定堆疊已合併並自動存檔。');
  }
  function select(id: ItemInstanceId) {
    popover.clear();
    if (!mergeMode) { setSelectedId(id); return; }
    if (!mergeSource || mergeSource === id) { setMergeSource(id); return; }
    merge(mergeSource, id);
  }
  const drag = useStackDrag(merge, select, busy);
  const dragItem = state.inventory.find((item) => item.id === drag.source);
  const filtered = groupInventory(filterInventory(state.inventory, gameCatalog, query, category, rarity));
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const activePage = Math.min(page, pageCount - 1);
  const visible = filtered.slice(activePage * PAGE_SIZE, (activePage + 1) * PAGE_SIZE);
  const selected = visible.find((item) => item.id === selectedId);
  const definition = selected && gameCatalog.items.get(selected.definitionId);
  const total = state.inventory.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="page-stack">
      {!state.previewSuppliesClaimed && (
        <Panel>
          <span className="preview-tag">開發預覽 · 一次性補給</span>
          <h2>旅人的測試補給</h2>
          <p>也可領取以下測試物品，練習整理、拆分與丟棄。</p>
          <p className="muted">{previewSupplies.map((item) => (gameCatalog.items.get(item.definitionId)?.name ?? item.definitionId) + ' ×' + item.quantity).join('、')}</p>
          <button className="character-primary" disabled={busy} onClick={() => void mutate((current) => claimPreviewSupplies(current, gameCatalog), '補給已領取並自動存檔。')}>領取預覽補給</button>
        </Panel>
      )}
      <Panel>
        <h2>物品欄</h2>
        <p className="muted">{state.inventory.length} 個堆疊 · 共 {total} 件物品 · 每頁 {PAGE_SIZE} 格（非容量上限） · 可堆疊物資每格上限 9999 萬</p>
        <div className="inventory-filters">
          <label>搜尋物品<input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setPage(0); setSelectedId(null); }} placeholder="名稱或 ID" /></label>
          <label>分類<select value={category} onChange={(e) => { setCategory(e.target.value); setPage(0); setSelectedId(null); }}><option value="all">全部分類</option>{Object.entries(categoryLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
          <label>稀有度<select value={rarity} onChange={(e) => { setRarity(e.target.value); setPage(0); setSelectedId(null); }}><option value="all">全部稀有度</option>{Object.entries(rarityLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
        </div>
        <div className="save-actions">
          <button disabled={busy || !state.inventory.length} onClick={() => void mutate((current) => consolidateInventory(current, gameCatalog), '相容堆疊已整理並自動存檔。')}>整理倉庫（合併堆疊）</button>
        </div>
        <p className="muted">點擊查看詳情；拖曳一個堆疊至另一個相容堆疊即可合併。可使用下方選擇模式替代拖曳。</p>
        <div className="save-actions"><button disabled={busy} aria-pressed={mergeMode} onClick={() => { setMergeMode(!mergeMode); setMergeSource(null); }}>{mergeMode ? '取消選擇合併' : '選擇兩個堆疊合併'}</button></div>
        {mergeMode && <p role="status">{mergeSource ? '請選擇目標堆疊' : '請選擇來源堆疊'}</p>}
        {!visible.length && <p>{state.inventory.length ? '沒有符合條件的物品。' : '倉庫空空如也。'}</p>}
        <div className="inventory-grid" aria-label="倉庫物品">
          {visible.map((item) => {
            const entry = gameCatalog.items.get(item.definitionId);
            if (!entry) return null;
            const scanEvents=popover.bind(item.id,{definition:entry,quantity:item.quantity,rarity:item.rarity,name:item.customName});
            const dragEvents=drag.bind(item.id);
            const isTarget = drag.target === item.id && drag.source !== item.id;
            const compatible = dragItem && canStack(dragItem, item, gameCatalog) && item.quantity < warehouseStackLimit(entry);
            return (
              <button key={item.id} type="button" className={'inventory-slot rarity-' + item.rarity + (drag.source === item.id || mergeSource === item.id ? ' stack-source' : '') + (isTarget ? compatible ? ' stack-target' : ' stack-invalid' : '')} data-stack-id={item.id} disabled={busy}
                aria-haspopup="dialog" aria-pressed={selectedId === item.id} aria-label={(item.customName ?? entry.name) + '，' + rarityLabels[item.rarity] + '，數量 ' + item.quantity}
                {...scanEvents} {...dragEvents}
                onPointerDown={event=>{popover.clear();dragEvents.onPointerDown(event);}}
                onPointerMove={event=>{dragEvents.onPointerMove(event);if(!mergeMode)scanEvents.onPointerMove(event);}}>
                <ItemIcon id={item.definitionId} fallback={categoryIcons[entry.category]} size={42} />
                <span className="item-name">{item.customName ?? entry.name}</span>
                <span className="item-count">×{item.quantity}</span>
              </button>
            );
          })}
          {Array.from({ length: PAGE_SIZE - visible.length }, (_, i) => <div key={'empty-' + i} className="inventory-slot empty-slot" aria-hidden="true" />)}
        </div>
        <ItemScanPopover preview={!drag.source&&!mergeMode&&!selected&&visible.some(item=>item.id===popover.preview?.key)?popover.preview:null} onDismiss={popover.clear}/>
        {drag.cursor && dragItem && <div className="stack-drag-ghost" aria-hidden="true" style={{ left: drag.cursor.x, top: drag.cursor.y }}><ItemIcon id={dragItem.definitionId} size={24} />{dragItem.customName ?? gameCatalog.items.get(dragItem.definitionId)?.name} ×{dragItem.quantity}</div>}
        <div className="inventory-pagination save-actions">
          <button disabled={activePage === 0} onClick={() => { setPage(activePage - 1); setSelectedId(null); }}>上一頁</button>
          <span>第 {activePage + 1} / {pageCount} 頁</span>
          <button disabled={activePage + 1 >= pageCount} onClick={() => { setPage(activePage + 1); setSelectedId(null); }}>下一頁</button>
        </div>
      </Panel>
      {selected && definition && (
        <ItemActionDialog key={selected.id} state={state} item={selected} definition={definition} busy={busy}
          error={error} message={message} mutate={mutate} onDismiss={() => setSelectedId(null)} />
      )}
    </div>
  );
}
