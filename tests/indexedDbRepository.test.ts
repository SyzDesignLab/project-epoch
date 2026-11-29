import { describe, expect, it } from 'vitest';
import { IDBFactory } from 'fake-indexeddb';
import { IndexedDbSaveRepository } from '../src/services/save/indexedDbRepository';

describe('IndexedDB repository (simulated IndexedDB)', () => {
  it('persists across repository instances', async () => {
    const factory = new IDBFactory();
    const first = new IndexedDbSaveRepository(() => factory);
    expect(await first.read()).toBeNull();
    expect(await first.replace(null, 'first')).toBe(true);
    expect(await new IndexedDbSaveRepository(() => factory).read()).toBe('first');
  });
  it('atomically rejects a stale writer', async () => {
    const factory = new IDBFactory();
    const a = new IndexedDbSaveRepository(() => factory);
    const b = new IndexedDbSaveRepository(() => factory);
    const results = await Promise.all([a.replace(null, 'a'), b.replace(null, 'b')]);
    expect(results.filter(Boolean)).toHaveLength(1);
    const current = await a.read();
    expect(current).toBe(results[0] ? 'a' : 'b');
    expect(await b.replace(null, 'stale')).toBe(false);
    expect(await a.replace(current, 'next')).toBe(true);
    expect(await b.read()).toBe('next');
  });
  it('reports missing IndexedDB', async () => {
    await expect(new IndexedDbSaveRepository(() => undefined).read()).rejects.toThrow('IndexedDB unavailable');
  });
  it('deletes only the expected record atomically', async () => {
    const factory = new IDBFactory();
    const repo = new IndexedDbSaveRepository(() => factory);
    await repo.replace(null, 'old');
    expect(await repo.replace('stale', null)).toBe(false);
    expect(await repo.read()).toBe('old');
    expect(await repo.replace('old', null)).toBe(true);
    expect(await new IndexedDbSaveRepository(() => factory).read()).toBeNull();
    expect(await repo.replace('old', 'stale')).toBe(false);
  });
});
