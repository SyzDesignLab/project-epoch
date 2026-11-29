import { useState } from 'react';
import { Panel } from '../../../components/ui/Panel';
import type { GameState } from '../../../core/model/gameState';
import type { ItemInstanceId } from '../../../core/model/ids';
import { consolidateInventory, removeItems, splitStack } from '../../../core/inventory/operations';
import { gameCatalog } from '../../../data/catalog';
import { previewSupplies } from '../../../data/previewSupplies';
import { claimPreviewSupplies } from '../logic/claimSupplies';
import { categoryIcons, categoryLabels, filterInventory, rarityLabels } from '../logic/presentation';
import { ItemDetails } from './ItemDetails';

const PAGE_SIZE = 24;
type Mutate = (transform: (state: GameState) => GameState, success: string) => Promise<void>;

export function InventoryPanel({ state, busy, mutate }: { state: GameState; busy: boolean; mutate: Mutate }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [rarity, setRarity] = useState('all');
  const [page, setPage] = useState(0);
  const [selectedId, setSelectedId] = useState<ItemInstanceId | null>(null);
  const [amount, setAmount] = useState('1');
  const filtered = filterInventory(state.inventory, gameCatalog, query, category, rarity);
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const activePage = Math.min(page, pageCount - 1);
  const visible = filtered.slice(activePage * PAGE_SIZE, (activePage + 1) * PAGE_SIZE);
  const selected = visible.find((item) => item.id === selectedId);
  const definition = selected && gameCatalog.items.get(selected.definitionId);
  const quantity = Number(amount);
  const validAmount = Number.isSafeInteger(quantity) && quantity >= 1;
  const total = state.inventory.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="page-stack">
      {!state.previewSuppliesClaimed && (
        <Panel>
          <span className="preview-tag">開發預覽 · 一次性補給</span>
          <h2>旅人的測試補給</h2>
          <p>採集系統尚未開放，可先領取以下測試物品，練習整理、拆分與丟棄。</p>
          <p className="muted">{previewSupplies.map((item) => (gameCatalog.items.get(item.definitionId)?.name ?? item.definitionId) + ' ×' + item.quantity).join('、')}</p>
          <button className="character-primary" disabled={busy} onClick={() => void mutate((current) => claimPreviewSupplies(current, gameCatalog), '補給已領取並自動存檔。')}>領取預覽補給</button>
        </Panel>
      )}
      <Panel>
        <h2>物品欄</h2>
        <p className="muted">{state.inventory.length} 個堆疊 · 共 {total} 件物品 · 每頁 {PAGE_SIZE} 格（非容量上限）</p>
        <div className="inventory-filters">
          <label>搜尋物品<input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setPage(0); setSelectedId(null); }} placeholder="名稱或 ID" /></label>
          <label>分類<select value={category} onChange={(e) => { setCategory(e.target.value); setPage(0); setSelectedId(null); }}><option value="all">全部分類</option>{Object.entries(categoryLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
          <label>稀有度<select value={rarity} onChange={(e) => { setRarity(e.target.value); setPage(0); setSelectedId(null); }}><option value="all">全部稀有度</option>{Object.entries(rarityLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
        </div>
        <div className="save-actions">
          <button disabled={busy || !state.inventory.length} onClick={() => void mutate((current) => consolidateInventory(current, gameCatalog), '相容堆疊已整理並自動存檔。')}>整理背包（合併堆疊）</button>
        </div>
        {!visible.length && <p>{state.inventory.length ? '沒有符合條件的物品。' : '背包空空如也。'}</p>}
        <div className="inventory-grid" aria-label="背包物品">
          {visible.map((item) => {
            const entry = gameCatalog.items.get(item.definitionId);
            if (!entry) return null;
            return (
              <button key={item.id} type="button" className={'inventory-slot rarity-' + item.rarity}
                aria-pressed={selectedId === item.id} aria-label={(item.customName ?? entry.name) + '，' + rarityLabels[item.rarity] + '，數量 ' + item.quantity}
                onClick={() => { setSelectedId(item.id); setAmount('1'); }}>
                <span className="item-symbol" aria-hidden="true">{categoryIcons[entry.category]}</span>
                <span className="item-name">{item.customName ?? entry.name}</span>
                <span className="item-count">×{item.quantity}</span>
              </button>
            );
          })}
          {Array.from({ length: PAGE_SIZE - visible.length }, (_, i) => <div key={'empty-' + i} className="inventory-slot empty-slot" aria-hidden="true" />)}
        </div>
        <div className="inventory-pagination save-actions">
          <button disabled={activePage === 0} onClick={() => { setPage(activePage - 1); setSelectedId(null); }}>上一頁</button>
          <span>第 {activePage + 1} / {pageCount} 頁</span>
          <button disabled={activePage + 1 >= pageCount} onClick={() => { setPage(activePage + 1); setSelectedId(null); }}>下一頁</button>
        </div>
      </Panel>
      {selected && definition && (
        <Panel>
          <ItemDetails item={selected} definition={definition} />
          <label className="inventory-amount">操作數量<input type="number" min="1" max={selected.quantity} step="1" value={amount} onChange={(e) => setAmount(e.target.value)} disabled={busy} /></label>
          <div className="save-actions">
            <button disabled={busy || !validAmount || quantity >= selected.quantity} onClick={() => void mutate((current) => splitStack(current, gameCatalog, selected.id, quantity), '物品已拆分並自動存檔。')}>拆分堆疊</button>
            <button className="discard-item" disabled={busy || !validAmount || quantity > selected.quantity} onClick={() => {
              if (window.confirm('確定丟棄 ' + (selected.customName ?? definition.name) + ' ×' + quantity + '？此操作不可復原。')) {
                void mutate((current) => removeItems(current, gameCatalog, selected.id, quantity), '物品已丟棄並自動存檔。');
              }
            }}>丟棄物品</button>
          </div>
        </Panel>
      )}
    </div>
  );
}
