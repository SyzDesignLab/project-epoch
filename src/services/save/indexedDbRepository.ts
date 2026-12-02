import {releaseStorage} from '../../core/release/channel';
import type { SaveRepository } from '../../core/save/repository';

const STORE = 'saves';
import {validProfileId} from '../../core/account/localProfiles';

export class IndexedDbSaveRepository implements SaveRepository {
  constructor(
    private readonly factory: () => IDBFactory | undefined = () => globalThis.indexedDB,
    private readonly dbName = releaseStorage.database,
    private readonly slotKey = 'primary',
  ) {if(!validProfileId(slotKey))throw new Error('Invalid local profile');}

  private open(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const factory = this.factory();
      if (!factory) { reject(new Error('IndexedDB unavailable')); return; }
      const request = factory.open(this.dbName, 1);
      let rejected = false;
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(STORE)) request.result.createObjectStore(STORE);
      };
      request.onerror = () => reject(request.error ?? new Error('Database open failed'));
      request.onblocked = () => {
        rejected = true;
        reject(new Error('Database upgrade blocked by another tab'));
      };
      request.onsuccess = () => {
        const db = request.result;
        if (rejected) { db.close(); return; }
        db.onversionchange = () => db.close();
        resolve(db);
      };
    });
  }

  async read(): Promise<string | null> {
    const db = await this.open();
    try {
      return await new Promise<string | null>((resolve, reject) => {
        const tx = db.transaction(STORE, 'readonly');
        const request = tx.objectStore(STORE).get(this.slotKey);
        tx.onabort = () => reject(tx.error ?? new Error('Read transaction aborted'));
        tx.oncomplete = () => {
          const result: unknown = request.result;
          if (result === undefined) resolve(null);
          else if (typeof result === 'string') resolve(result);
          else reject(new Error('Invalid stored record type'));
        };
      });
    } finally { db.close(); }
  }

  async replace(expected: string | null, next: string | null): Promise<boolean> {
    const db = await this.open();
    try {
      return await new Promise<boolean>((resolve, reject) => {
        const tx = db.transaction(STORE, 'readwrite');
        const store = tx.objectStore(STORE);
        const request = store.get(this.slotKey);
        let changed = false;
        tx.onabort = () => reject(tx.error ?? new Error('Write transaction aborted'));
        tx.oncomplete = () => resolve(changed);
        request.onsuccess = () => {
          const current: unknown = request.result;
          if ((current === undefined ? null : current) !== expected) return;
          if (next === null) store.delete(this.slotKey);
          else store.put(next, this.slotKey);
          changed = true;
        };
      });
    } finally { db.close(); }
  }
}
