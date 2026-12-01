import {WAREHOUSE_STACK_LIMIT} from '../src/core/inventory/limits';
import { describe, expect, it } from 'vitest';
import { addItems, canStack, consolidateInventory, removeItems, splitStack, type ItemGrant } from '../src/core/inventory/operations';
import { createInitialGameState } from '../src/core/model/gameState';
import type { ItemInstanceId } from '../src/core/model/ids';
import { decodeSave, encodeSave } from '../src/core/save/codec';
import { gameCatalog } from '../src/data/catalog';
import { claimPreviewSupplies } from '../src/features/inventory/logic/claimSupplies';
import { filterInventory, groupInventory } from '../src/features/inventory/logic/presentation';

const initial = () => createInitialGameState('player.test', '旅人');
const ids = () => { let i = 0; return (): ItemInstanceId => `instance.test_${++i}`; };
const stone: ItemGrant = { definitionId: 'item.stone', quantity: 1, rarity: 'common', effects: [] };
const give = (quantity: number) => addItems(initial(), gameCatalog, { ...stone, quantity }, ids());

describe('inventory operations', () => {
  it('adds stacks up to the definition limit without mutating the input', () => {
    const state = initial();
    const next = addItems(state, gameCatalog, { ...stone, quantity: 201 }, ids());
    expect(next.inventory.map((item) => item.quantity)).toEqual([201]);
    expect(state.inventory).toEqual([]);
  });
  it('fills existing compatible stacks before allocating more', () => {
    const generate = ids();
    const first = addItems(initial(), gameCatalog, { ...stone, quantity: 90 }, generate);
    const next = addItems(first, gameCatalog, { ...stone, quantity: 12 }, generate);
    expect(next.inventory.map((item) => item.quantity)).toEqual([102]);
    expect(next.inventory[0]?.id).toBe(first.inventory[0]?.id);
  });
  it('never stacks equipment', () => {
    const next = addItems(initial(), gameCatalog, { ...stone, definitionId: 'item.stone_blade', quantity: 2 }, ids());
    expect(next.inventory.map((item) => item.quantity)).toEqual([1, 1]);
    expect(canStack(next.inventory[0]!, next.inventory[1]!, gameCatalog)).toBe(false);
  });
  it('compares rarity, name, creator, definition and effects', () => {
    for (const different of [
      { ...stone, rarity: 'rare' } as const,
      { ...stone, customName: '古石' },
      { ...stone, craftedBy: 'player.other' } as const,
      { ...stone, definitionId: 'item.wood' } as const,
      { ...stone, effects: [{ kind: 'burn', value: 2 }] } as const,
    ]) expect(canStack(stone, different, gameCatalog)).toBe(false);
    const a = { ...stone, effects: [{ kind: 'burn', value: 2 }, { kind: 'attack', value: 1 }] } as const;
    expect(canStack(a, { ...a, effects: [...a.effects].reverse() }, gameCatalog)).toBe(true);
  });
  it('splits while preserving metadata and quantity', () => {
    const generate = ids();
    const state = addItems(initial(), gameCatalog, { ...stone, quantity: 8, customName: '古石', rarity: 'rare' }, generate);
    const next = splitStack(state, gameCatalog, state.inventory[0]!.id, 3, generate);
    expect(next.inventory.map((item) => item.quantity)).toEqual([5, 3]);
    expect(next.inventory[1]).toMatchObject({ customName: '古石', rarity: 'rare' });
    expect(next.inventory[0]?.id).not.toBe(next.inventory[1]?.id);
    expect(state.inventory[0]?.quantity).toBe(8);
  });
  it('rejects invalid splits and duplicate IDs', () => {
    const state = give(5);
    const id = state.inventory[0]!.id;
    expect(() => splitStack(state, gameCatalog, id, 5, ids())).toThrow();
    expect(() => splitStack(state, gameCatalog, id, 2, () => id)).toThrow();
    expect(() => splitStack(state, gameCatalog, 'instance.missing', 1, ids())).toThrow();
  });
  it('removes a partial or entire stack', () => {
    const state = give(5);
    const id = state.inventory[0]!.id;
    const next = removeItems(state, gameCatalog, id, 2);
    expect(next.inventory[0]?.quantity).toBe(3);
    expect(removeItems(next, gameCatalog, id, 3).inventory).toEqual([]);
    expect(state.inventory[0]?.quantity).toBe(5);
  });
  it.each([0, -1, 1.5, Infinity])('rejects invalid quantities %s', (quantity) => {
    const state = give(5);
    expect(() => addItems(state, gameCatalog, { ...stone, quantity }, ids())).toThrow();
    expect(() => removeItems(state, gameCatalog, state.inventory[0]!.id, quantity)).toThrow();
  });
  it('rejects unknown items, invalid effects, excessive grants and over-removal', () => {
    const state = give(5);
    expect(() => addItems(state, gameCatalog, { ...stone, definitionId: 'item.unknown' }, ids())).toThrow();
    expect(() => addItems(initial(), gameCatalog, { ...stone, effects: [{ kind: 'attack', value: -1 }] }, ids())).toThrow();
    expect(() => addItems(state, gameCatalog, { ...stone, quantity: 10001 }, ids())).toThrow();
    expect(() => removeItems(state, gameCatalog, state.inventory[0]!.id, 6)).toThrow();
  });
  it('consolidates only compatible stacks, respects max and retains totals', () => {
    const generate = ids();
    const state = addItems(initial(), gameCatalog, { ...stone, quantity: 120 }, generate);
    const split = splitStack(state, gameCatalog, state.inventory[0]!.id, 10, generate);
    const mixed = addItems(split, gameCatalog, { ...stone, quantity: 2, rarity: 'rare' }, generate);
    const result = consolidateInventory(mixed, gameCatalog);
    expect(result.inventory.map((item) => item.quantity)).toEqual([120, 2]);
    expect(result.inventory.at(-1)?.rarity).toBe('rare');
    expect(consolidateInventory(result, gameCatalog)).toEqual(result);
  });
});

describe('preview supplies and presentation', () => {
  it('claims once, preserves character and round trips the claim flag', () => {
    const state = initial();
    const next = claimPreviewSupplies(state, gameCatalog, ids());
    expect(next.inventory).toHaveLength(8);
    expect(next.previewSuppliesClaimed).toBe(true);
    expect(next.character).toEqual(state.character);
    expect(() => claimPreviewSupplies(next, gameCatalog, ids())).toThrow();
    const decoded = decodeSave(encodeSave(next, gameCatalog, '2026-01-01T00:00:00.000Z'), gameCatalog);
    expect(decoded).toMatchObject({ ok: true, envelope: { state: next } });
  });
  it('preserves existing inventory and allows older saves without a flag', () => {
    const generate = ids();
    const state = addItems(initial(), gameCatalog, { ...stone, quantity: 2 }, generate);
    const next = claimPreviewSupplies(state, gameCatalog, generate);
    expect(next.inventory.find((item) => item.definitionId === 'item.stone')?.quantity).toBe(14);
    expect(state.previewSuppliesClaimed).toBeUndefined();
  });
  it('filters name, definition, category and rarity', () => {
    const state = claimPreviewSupplies(initial(), gameCatalog, ids());
    expect(filterInventory(state.inventory, gameCatalog, '恐龍', 'material', 'all')).toHaveLength(2);
    expect(filterInventory(state.inventory, gameCatalog, ' ITEM.STONE ', 'weapon', 'all')).toHaveLength(1);
    expect(filterInventory(state.inventory, gameCatalog, '', 'blueprint', 'rare')).toHaveLength(1);
    expect(filterInventory(state.inventory, gameCatalog, '不存在', 'all', 'all')).toEqual([]);
  });
  it('rejects an invalid claim flag in imported saves', () => {
    const raw = JSON.stringify({ format: 'project-epoch', schemaVersion: 2, savedAt: '2026-01-01T00:00:00.000Z', state: { ...initial(), previewSuppliesClaimed: 'yes' } });
    expect(decodeSave(raw, gameCatalog)).toMatchObject({ ok: false, code: 'invalid_state' });
  });
});

it('groups existing and overflow stacks by definition without merging metadata or changing the saved order',()=>{
 const gen=ids();
 let s=addItems(initial(),gameCatalog,{...stone,quantity:99},gen);
 s=addItems(s,gameCatalog,{...stone,definitionId:'item.wood',quantity:99},gen);
 s=addItems(s,gameCatalog,{...stone,quantity:7},gen);
 s=addItems(s,gameCatalog,{...stone,rarity:'rare',quantity:2},gen);
 s=addItems(s,gameCatalog,{...stone,definitionId:'item.wood',quantity:40},gen);
 s=splitStack(s,gameCatalog,s.inventory.find(x=>x.definitionId==='item.stone'&&x.rarity==='common')!.id,7,gen);
 s=splitStack(s,gameCatalog,s.inventory.find(x=>x.definitionId==='item.wood')!.id,40,gen);
 const original=s.inventory.map(x=>x.id);
 const sorted=groupInventory(s.inventory);
 expect(sorted.map(x=>[x.definitionId,x.quantity,x.rarity])).toEqual([['item.stone',99,'common'],['item.stone',7,'common'],['item.stone',2,'rare'],['item.wood',99,'common'],['item.wood',40,'common']]);
 expect(s.inventory.map(x=>x.id)).toEqual(original);
 expect(new Set(sorted.map(x=>x.id))).toEqual(new Set(original));
});

it('accepts 99,990,000 per compatible warehouse stack, splits overflow, and round trips saves',()=>{
 const gen=ids();
 const before={...initial(),inventory:[{...stone,id:'instance.existing' as const,quantity:WAREHOUSE_STACK_LIMIT-1}]};
 const next=addItems(before,gameCatalog,{...stone,quantity:3},gen);
 expect(next.inventory.map(x=>x.quantity)).toEqual([WAREHOUSE_STACK_LIMIT,2]);
 expect(decodeSave(encodeSave(next,gameCatalog,'2026-01-01T00:00:00.000Z'),gameCatalog)).toMatchObject({ok:true,envelope:{state:next}});
 expect(()=>encodeSave({...before,inventory:[{...before.inventory[0]!,quantity:WAREHOUSE_STACK_LIMIT+1}]},gameCatalog,'2026-01-01T00:00:00.000Z')).toThrow();
});
