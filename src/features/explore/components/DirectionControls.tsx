import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { HudArt } from './HudArt';
import { sampleJoystick } from '../../../game/systems/joystick';
import type { Direction } from '../../../game/systems/movement';

const CENTER = { x: 0, y: 0 };

export function VirtualJoystick({ disabled, onDirections }: {
  disabled: boolean;
  onDirections: (directions: readonly Direction[]) => void;
}) {
  const pointer = useRef<number | null>(null);
  const [offset, setOffset] = useState(CENTER);
  const reset = useCallback(() => {
    pointer.current = null;
    setOffset(CENTER);
    onDirections([]);
  }, [onDirections]);

  useEffect(() => {
    window.addEventListener('blur', reset);
    document.addEventListener('visibilitychange', reset);
    return () => {
      window.removeEventListener('blur', reset);
      document.removeEventListener('visibilitychange', reset);
      onDirections([]);
    };
  }, [reset, onDirections]);

  useEffect(() => { if (disabled) reset(); }, [disabled, reset]);

  function move(event: PointerEvent<HTMLButtonElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    const radius = Math.min(bounds.width, bounds.height) * 0.30;
    const sample = sampleJoystick((event.clientX - bounds.left - bounds.width / 2) / radius,
      (event.clientY - bounds.top - bounds.height / 2) / radius);
    setOffset({ x: sample.x * 30, y: sample.y * 30 });
    onDirections(sample.directions);
  }

  function end(event: PointerEvent<HTMLButtonElement>) {
    if (pointer.current !== event.pointerId) return;
    reset();
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  }

  return (
    <button type="button" className="virtual-joystick" aria-label="移動搖桿，拖曳或使用方向鍵" disabled={disabled}
      onPointerDown={(event) => {
        if (disabled || pointer.current !== null || event.button !== 0) return;
        event.preventDefault();
        event.currentTarget.focus({ preventScroll: true });
        pointer.current = event.pointerId;
        event.currentTarget.setPointerCapture(event.pointerId);
        move(event);
      }}
      onPointerMove={(event) => { if (pointer.current === event.pointerId) move(event); }}
      onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end} onBlur={()=>{if(pointer.current===null)reset();}}>
      <span className="joystick-ring" aria-hidden="true" /><HudArt name="joystick-ring" className="joystick-outer-art"/>
      <span className="joystick-tick tick-top" aria-hidden="true">▲</span>
      <span className="joystick-tick tick-left" aria-hidden="true">◀</span>
      <span className="joystick-tick tick-right" aria-hidden="true">▶</span>
      <span className="joystick-tick tick-bottom" aria-hidden="true">▼</span>
      <span className="joystick-knob" aria-hidden="true" style={{ left: (50 + offset.x) + '%', top: (50 + offset.y) + '%' }}><HudArt name="joystick-knob"/></span>
    </button>
  );
}
