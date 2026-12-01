import { useEffect, useId, useRef, useState } from 'react';
import type { GameState } from '../../../core/model/gameState';
import type { ItemDefinition, ItemInstance } from '../../../core/model/item';
import { removeItems, splitStack } from '../../../core/inventory/operations';
import { gameCatalog } from '../../../data/catalog';
import { adjustQuantity, parseQuantity } from '../logic/quantity';
import { inspectRecipe, learnRecipe } from '../../../core/recipes/operations';
import { ItemDetails } from './ItemDetails';

type Mutate = (transform: (state: GameState) => GameState, success: string) => Promise<void>;

export function ItemActionDialog({ state, item, definition, busy, error, message, mutate, onDismiss }: {
  state: GameState;
  item: ItemInstance;
  definition: ItemDefinition;
  busy: boolean;
  error: string;
  message: string;
  mutate: Mutate;
  onDismiss: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const amountId = useId();
  const [amount, setAmount] = useState('1');
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const quantity = parseQuantity(amount, item.quantity);
  const recipe=definition.category==='blueprint'?gameCatalog.recipes.get(definition.recipeId):undefined;
  const learning=recipe?inspectRecipe(state,gameCatalog,recipe):undefined;

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    const previous = document.activeElement;
    element.showModal();
    return () => {
      if (element.open) element.close();
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, []);

  function changeAmount(value: string) {
    setAmount(value);
    setConfirmDiscard(false);
  }

  return (
    <dialog ref={dialog} className="item-dialog" aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); if (!busy) onDismiss(); }}
      onClick={(event) => { if (event.target === event.currentTarget && !busy) onDismiss(); }}>
      <div className="item-dialog-content">
        <header className="item-dialog-header">
          <h2 id={titleId}>物品詳情與操作</h2>
          <button type="button" className="dialog-close" aria-label="關閉物品視窗" disabled={busy} onClick={onDismiss}>×</button>
        </header>
        <ItemDetails item={item} definition={definition} />
        {recipe&&learning&&<div className="save-actions"><button type="button" className="character-primary" disabled={busy||learning.learned||!learning.eraReady} onClick={()=>void mutate(current=>learnRecipe(current,gameCatalog,recipe.id,item.id),'配方已學習並永久保存。')}>{learning.learned?'已學習此配方':!learning.eraReady?'文明尚未解鎖':'學習圖紙（消耗 ×1）'}</button></div>}
        <div className="inventory-quantity">
          <label htmlFor={amountId}>操作數量（最多 {item.quantity} 件）</label>
          <div className="quantity-stepper">
            <button type="button" disabled={busy || quantity === 1} onClick={() => changeAmount(adjustQuantity(amount, -10, item.quantity))}>−10</button>
            <input id={amountId} type="number" inputMode="numeric" min="1" max={item.quantity} step="1" value={amount}
              aria-invalid={quantity === null} disabled={busy} onChange={(event) => changeAmount(event.target.value)} />
            <button type="button" disabled={busy || quantity === item.quantity} onClick={() => changeAmount(adjustQuantity(amount, 10, item.quantity))}>+10</button>
          </div>
          {quantity === null && <p className="save-error">請輸入 1 至 {item.quantity} 的整數。</p>}
        </div>
        <div className="save-actions">
          <button type="button" disabled={busy || quantity === null || quantity >= item.quantity} onClick={() => {
            if (quantity === null) return;
            setConfirmDiscard(false);
            void mutate((current) => splitStack(current, gameCatalog, item.id, quantity), '物品已拆分並自動存檔。');
          }}>拆分堆疊</button>
          <button type="button" className="discard-item" disabled={busy || quantity === null} onClick={() => setConfirmDiscard(true)}>丟棄物品</button>
        </div>
        {confirmDiscard && quantity !== null && (
          <div className="discard-confirm">
            <p>確定丟棄 {item.customName ?? definition.name} ×{quantity}？此操作不可復原。</p>
            <div className="save-actions">
              <button type="button" disabled={busy} onClick={() => setConfirmDiscard(false)}>取消</button>
              <button type="button" className="discard-item" disabled={busy} onClick={() => {
                setConfirmDiscard(false);
                void mutate((current) => removeItems(current, gameCatalog, item.id, quantity), '物品已丟棄並自動存檔。');
              }}>確認丟棄</button>
            </div>
          </div>
        )}
        {busy && <p role="status">儲存中…</p>}
        {error && <p role="alert" className="save-error">{error}</p>}
        {message && <p role="status">{message}</p>}
      </div>
    </dialog>
  );
}
