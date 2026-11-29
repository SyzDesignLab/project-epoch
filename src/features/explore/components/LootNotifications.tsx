import { useCallback, useEffect, useRef, useState } from 'react';

interface LootNotice { id: number; label: string; quantity: number }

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
  const notify = useCallback((label: string, quantity: number) => {
    if (!alive.current) return;
    const id = ++next.current;
    setNotices((old) => [...old.slice(-3), { id, label, quantity }]);
    timers.current.set(id, setTimeout(() => {
      timers.current.delete(id);
      if (alive.current) setNotices((old) => old.filter((notice) => notice.id !== id));
    }, 3200));
  }, []);
  return { notices, notify };
}

export function LootNotifications({ notices }: { notices: readonly LootNotice[] }) {
  return <div className="loot-notifications" role="log" aria-live="polite" aria-label="採集通知">
    {notices.map((notice) => <div className="loot-notice" key={notice.id}>✓ 探索取得：{notice.label} ×{notice.quantity}</div>)}
  </div>;
}
