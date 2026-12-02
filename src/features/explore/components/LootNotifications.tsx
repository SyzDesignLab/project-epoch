import { useCallback, useEffect, useRef, useState } from 'react';

import { ItemIcon } from '../../../components/ui/ItemIcon';
import type { ItemDefinitionId } from '../../../core/model/ids';

import type { Rarity,Workmanship } from '../../../core/model/item';
export interface NoticeOptions { kind?: 'craft'|'overflow'|'remaining'; rarity?: Rarity; grade?: Workmanship['grade']|undefined }
interface LootNotice { id: number; label: string; quantity: number; itemId: ItemDefinitionId; options?:NoticeOptions }

export function useLootNotifications() {
  const [notices, setNotices] = useState<LootNotice[]>([]);
  const next = useRef(0);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());
  const alive = useRef(false);
  useEffect(() => {
    alive.current = true;
    const pending = timers.current;
    return () => { alive.current = false; pending.forEach(clearTimeout); pending.clear(); };
  }, []);
  const notify = useCallback((label: string, quantity: number, itemId: ItemDefinitionId, options?:NoticeOptions) => {
    if (!alive.current) return;
    const id = ++next.current;
    setNotices((old) => [...old.slice(-3), { id, label, quantity, itemId, ...(options?{options}:{}) }]);
    timers.current.set(id, setTimeout(() => {
      timers.current.delete(id);
      if (alive.current) setNotices((old) => old.filter((notice) => notice.id !== id));
    }, 3200));
  }, []);
  return { notices, notify };
}

export function LootNotifications({ notices }: { notices: readonly LootNotice[] }) {
  return <div className="loot-notifications" role="log" aria-live="polite" aria-label="物品取得通知">
    {notices.map((notice) => <div className={'loot-notice item-art-row'+(notice.options?.kind==='craft'?' craft-notice rarity-'+notice.options.rarity+(notice.options.grade?' workmanship-'+notice.options.grade:''):'')} key={notice.id}><ItemIcon id={notice.itemId} size={26} /><span>{notice.options?.kind==='overflow'?'背包容量不足・未收取':notice.options?.kind==='remaining'?'背包容量不足・留在資源點':notice.options?.kind==='craft'?'✓ 製造成功':'✓ 探索取得'}：{notice.label} ×{notice.quantity}</span></div>)}
  </div>;
}
