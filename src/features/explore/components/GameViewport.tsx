import { useEffect, useRef, useState } from 'react';
import type { WorldPoint } from '../../../game/config/dimensions';

import { directionFromKey, type Direction } from '../../../game/systems/movement';
import { DirectionControls } from './DirectionControls';

export function GameViewport({ playerName }: { playerName: string }) {
  const held = useRef(new Map<string, Direction>());
  const root = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState('');
  const [point, setPoint] = useState<WorldPoint | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const clear = () => held.current.clear();
    window.addEventListener('blur', clear);
    document.addEventListener('visibilitychange', clear);
    return () => { window.removeEventListener('blur', clear); document.removeEventListener('visibilitychange', clear); clear(); };
  }, []);

  useEffect(() => {
    const container = root.current;
    if (!container) return;
    const host = document.createElement('div');
    host.className = 'phaser-host';
    container.appendChild(host);
    let active = true;
    let game: ReturnType<typeof import('../../../game/createGame').createGame> | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    void import('../../../game/createGame').then(({ createGame }) => {
      if (!active) return;
      timer = setTimeout(() => {
        if (active) { setError('遊戲場景啟動逾時，請重試。'); setStatus('error'); }
      }, 15000);
      game = createGame(host, {
        playerName,
        readDirections: () => new Set(held.current.values()),
        onReady: () => {
          clearTimeout(timer);
          if (active) setStatus('ready');
        },
        onInspect: (position) => { if (active) setPoint(position); },
      });
    }).catch((reason: unknown) => {
      clearTimeout(timer);
      if (active) { setError(reason instanceof Error ? reason.message : String(reason)); setStatus('error'); }
    });
    return () => {
      active = false;
      held.current.clear();
      clearTimeout(timer);
      game?.destroy(true);
      host.remove();
    };
  }, [attempt, playerName]);

  return (
    <div className="explore-viewport" onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) held.current.clear();
    }} onKeyDown={(event) => {
      const direction = directionFromKey(event.key);
      if (status !== 'ready' || !direction || event.altKey || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      held.current.set('key:' + event.code, direction);
    }} onKeyUp={(event) => {
      if (directionFromKey(event.key)) { event.preventDefault(); held.current.delete('key:' + event.code); }
    }}>
      <div className="phaser-frame" ref={root} tabIndex={0} onPointerDown={(event) => event.currentTarget.focus({ preventScroll: true })} aria-label="原始時代測試場景，方向鍵或 WASD 移動" />
      {status === 'loading' && <p role="status">載入 2D 引擎中…</p>}
      {status === 'error' && <div className="save-actions"><p role="alert">{error}</p><button onClick={() => { setStatus('loading'); setError(''); setPoint(null); setAttempt((value) => value + 1); }}>重新載入場景</button></div>}
      {status === 'ready' && <p role="status">場景已就緒 · {point ? '檢視座標 X ' + point.x + ' / Y ' + point.y : '點擊或輕觸場景檢視座標'}</p>}
      <DirectionControls disabled={status !== 'ready'} press={(source, direction) => held.current.set(source, direction)} release={(source) => held.current.delete(source)} />
      <p className="muted">點擊畫布後使用 WASD 或方向鍵，手機可長按方向按鈕。粉色標記只是檢視座標；移動不改變存檔。</p>
    </div>
  );
}
