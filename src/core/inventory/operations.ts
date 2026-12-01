import {warehouseStackLimit} from './limits';
import { recordDiscoveries } from '../codex/discovery';
import type { Catalog } from '../model/catalog';
import type { GameState } from '../model/gameState';
import { hasIdPrefix, type ItemInstanceId } from '../model/ids';
import type { ItemInstance } from '../model/item';
import { validateGameState } from '../validation/gameState';
import { isInteger } from '../validation/primitives';

export type ItemGrant = Omit<ItemInstance, 'id'>;
export type ItemIdFactory = () => ItemInstanceId;
export const createItemId: ItemIdFactory = () => `instance.${globalThis.crypto.randomUUID()}`;

function requireQuantity(quantity: number) {
  if (!isInteger(quantity, 1)) throw new Error('數量必須為正整數。');
}

function checked(state: GameState, catalog: Catalog): GameState {
  const issues = validateGameState(state, catalog);
  if (issues.length) throw new Error('背包資料無效：' + issues[0]?.path);
  return state;
}

function newId(inventory: readonly ItemInstance[], generate: ItemIdFactory): ItemInstanceId {
  const id = generate();
  if (!hasIdPrefix(id, 'instance') || inventory.some((item) => item.id === id)) {
    throw new Error('物品識別碼無效或重複。');
  }
  return id;
}

/** Exact metadata match; effect order does not affect stack compatibility. */
function stackKey(item: ItemGrant): string {
  const effects = item.effects.map(({ kind, value }) => [kind, value]).sort((a, b) => String(a[0]).localeCompare(String(b[0])));
  return JSON.stringify([item.definitionId, item.rarity, item.customName ?? null, item.craftedBy ?? null, item.workmanship?.grade??null,item.workmanship?.defect??null, effects]);
}

export function canStack(a: ItemGrant, b: ItemGrant, catalog: Catalog): boolean {
  return (catalog.items.get(a.definitionId)?.maxStack ?? 0) > 1 && stackKey(a) === stackKey(b);
}

/** Atomically compute a grant; caller commits the returned state. */
export function addItems(state: GameState, catalog: Catalog, grant: ItemGrant, generate: ItemIdFactory = createItemId): GameState {
  checked(state, catalog);
  requireQuantity(grant.quantity);
  if (grant.quantity > 10000) throw new Error('單次新增數量超過 10000。');
  const definition = catalog.items.get(grant.definitionId);
  if (!definition) throw new Error('未知物品。');
  // Validate metadata even if every unit fits in existing stacks.
  const probeId = newId([...state.inventory,...(state.shopLayout??[]).map(p=>p.item)], generate);
  const probe: ItemInstance = { ...grant, id: probeId, quantity: 1 };
  checked({ ...state, inventory: [...state.inventory, probe] }, catalog);
  let remaining = grant.quantity;
  const inventory = state.inventory.map((item) => {
    if (!remaining || !canStack(item, grant, catalog)) return item;
    const added = Math.min(remaining, warehouseStackLimit(definition) - item.quantity);
    remaining -= added;
    return added ? { ...item, quantity: item.quantity + added } : item;
  });
  let first = true;
  while (remaining) {
    const quantity = Math.min(remaining, warehouseStackLimit(definition));
    const id = first ? probeId : newId([...inventory,...(state.shopLayout??[]).map(p=>p.item)], generate);
    first = false;
    inventory.push({ ...grant, id, quantity, effects: grant.effects.map((effect) => ({ ...effect })) });
    remaining -= quantity;
  }
  return checked(recordDiscoveries({ ...recordDiscoveries(state), inventory }), catalog);
}

export function splitStack(state: GameState, catalog: Catalog, id: ItemInstanceId, quantity: number, generate: ItemIdFactory = createItemId): GameState {
  checked(state, catalog);
  requireQuantity(quantity);
  const source = state.inventory.find((item) => item.id === id);
  if (!source || quantity >= source.quantity) throw new Error('拆分數量必須小於原堆疊。');
  const splitId = newId([...state.inventory,...(state.shopLayout??[]).map(p=>p.item)], generate);
  const inventory = state.inventory.flatMap((item) => item.id === id
    ? [{ ...item, quantity: item.quantity - quantity }, { ...item, id: splitId, quantity }]
    : [item]);
  return checked({ ...state, inventory }, catalog);
}

export function removeItems(state: GameState, catalog: Catalog, id: ItemInstanceId, quantity: number): GameState {
  checked(state, catalog);
  requireQuantity(quantity);
  const source = state.inventory.find((item) => item.id === id);
  if (!source || quantity > source.quantity) throw new Error('物品不存在或數量不足。');
  const inventory = state.inventory.flatMap((item) => item.id !== id ? [item]
    : item.quantity === quantity ? [] : [{ ...item, quantity: item.quantity - quantity }]);
  return checked({ ...recordDiscoveries(state), inventory }, catalog);
}

/** Fill compatible stacks in existing order; never merge equipment or distinct metadata. */
export function consolidateInventory(state: GameState, catalog: Catalog): GameState {
  checked(state, catalog);
  const inventory: ItemInstance[] = [];
  const available = new Map<string, number[]>();
  for (const item of state.inventory) {
    const definition=catalog.items.get(item.definitionId);
    const max=definition?warehouseStackLimit(definition):1;
    if (max === 1) { inventory.push(item); continue; }
    const key = stackKey(item);
    let remaining = item.quantity;
    const candidates = available.get(key) ?? [];
    while (remaining && candidates.length) {
      const index = candidates[0];
      const target = index === undefined ? undefined : inventory[index];
      if (!target || index === undefined) throw new Error('Invalid stack index');
      const added = Math.min(remaining, max - target.quantity);
      inventory[index] = { ...target, quantity: target.quantity + added };
      remaining -= added;
      if (target.quantity + added === max) candidates.shift();
    }
    if (remaining) {
      if (remaining < max) candidates.push(inventory.length);
      inventory.push({ ...item, quantity: remaining });
    }
    available.set(key, candidates);
  }
  return checked({ ...state, inventory }, catalog);
}

/** Transfer only the selected source into the selected compatible target. */
export function mergeStacks(state: GameState, catalog: Catalog, sourceId: ItemInstanceId, targetId: ItemInstanceId): GameState {
  checked(state, catalog);
  const source = state.inventory.find((item) => item.id === sourceId);
  const target = state.inventory.find((item) => item.id === targetId);
  if (!source || !target || sourceId === targetId) throw new Error('請選擇兩個不同的物品堆疊。');
  if (!canStack(source, target, catalog)) throw new Error('兩個物品堆疊不相容。');
  const definition=catalog.items.get(target.definitionId);
  const maximum=definition?warehouseStackLimit(definition):1;
  const moved = Math.min(source.quantity, maximum - target.quantity);
  if (moved <= 0) throw new Error('目標堆疊已滿。');
  const inventory = state.inventory.flatMap((item) => {
    if (item.id === sourceId) return moved === source.quantity ? [] : [{ ...item, quantity: item.quantity - moved }];
    return item.id === targetId ? [{ ...item, quantity: item.quantity + moved }] : [item];
  });
  return checked({ ...state, inventory }, catalog);
}
