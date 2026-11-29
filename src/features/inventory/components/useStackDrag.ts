import { useRef, useState, type PointerEvent, type MouseEvent } from 'react';
import type { ItemInstanceId } from '../../../core/model/ids';

interface Drag { id: ItemInstanceId; pointer: number; x: number; y: number; moved: boolean }

export function useStackDrag(merge: (source: ItemInstanceId, target: ItemInstanceId) => void, select: (id: ItemInstanceId) => void, busy: boolean) {
  const active = useRef<Drag | null>(null);
  const suppressClick = useRef(false);
  const [source, setSource] = useState<ItemInstanceId | null>(null);
  const [target, setTarget] = useState<ItemInstanceId | null>(null);
  const [cursor, setCursor] = useState<{x: number; y: number} | null>(null);
  function hit(x: number, y: number): ItemInstanceId | null {
    const id = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-stack-id]')?.dataset.stackId;
    return id?.startsWith('instance.') ? id as ItemInstanceId : null;
  }
  function clear() { active.current = null; setSource(null); setTarget(null); setCursor(null); }
  function bind(id: ItemInstanceId) {
    return {
      onPointerDown(event: PointerEvent<HTMLButtonElement>) {
        if (busy || active.current || event.button !== 0) return;
        suppressClick.current = false;
        active.current = { id, pointer: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
        event.currentTarget.setPointerCapture(event.pointerId);
      },
      onPointerMove(event: PointerEvent<HTMLButtonElement>) {
        const drag = active.current;
        if (!drag || drag.pointer !== event.pointerId) return;
        if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 8) return;
        drag.moved = true;
        suppressClick.current = true;
        setSource(id);
        setTarget(hit(event.clientX, event.clientY));
        setCursor({ x: event.clientX, y: event.clientY });
      },
      onPointerUp(event: PointerEvent<HTMLButtonElement>) {
        const drag = active.current;
        if (!drag || drag.pointer !== event.pointerId) return;
        const destination = hit(event.clientX, event.clientY);
        clear();
        if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
        if (drag.moved && destination && destination !== id && !busy) merge(id, destination);
      },
      onPointerCancel(event: PointerEvent<HTMLButtonElement>) {
        if (active.current?.pointer === event.pointerId) clear();
      },
      onLostPointerCapture(event: PointerEvent<HTMLButtonElement>) {
        if (active.current?.pointer === event.pointerId) clear();
      },
      onClick(event: MouseEvent<HTMLButtonElement>) {
        if (event.detail !== 0 && suppressClick.current) { suppressClick.current = false; return; }
        if (!busy) select(id);
      },
      onContextMenu(event: MouseEvent<HTMLButtonElement>) { event.preventDefault(); },
    };
  }
  return { bind, source, target, cursor };
}
