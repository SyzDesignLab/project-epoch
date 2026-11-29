import { useEffect, useRef, useState } from 'react';
import type { WorldPoint } from '../../../game/config/dimensions';

export function GameViewport() {
  const root = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState('');
  const [point, setPoint] = useState<WorldPoint | null>(null);
  const [attempt, setAttempt] = useState(0);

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
      clearTimeout(timer);
      game?.destroy(true);
      host.remove();
    };
  }, [attempt]);

  return (
    <div className="explore-viewport">
      <div className="phaser-frame" ref={root} aria-label="原始時代測試場景" />
      {status === 'loading' && <p role="status">載入 2D 引擎中…</p>}
      {status === 'error' && <div className="save-actions"><p role="alert">{error}</p><button onClick={() => { setStatus('loading'); setError(''); setPoint(null); setAttempt((value) => value + 1); }}>重新載入場景</button></div>}
      {status === 'ready' && <p role="status">場景已就緒 · {point ? '檢視座標 X ' + point.x + ' / Y ' + point.y : '點擊或輕觸場景檢視座標'}</p>}
      <p className="muted">中心標記為角色出生點；粉色標記僅代表點擊位置，不會移動角色或改變存檔。</p>
    </div>
  );
}
