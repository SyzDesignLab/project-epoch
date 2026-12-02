import { useEffect, useRef, type ReactNode } from 'react';
import {releaseChannel,channelLabels} from '../../core/release/channel';
import { projectInfo } from '../../core/projectInfo';
import { type RouteId } from '../../app/navigation';
import { GameNavigation } from './GameNavigation';

export function GameShell({ active, children }: { active: RouteId; children: ReactNode }) {
  const main = useRef<HTMLElement>(null);
  const previous = useRef(active);
  useEffect(() => {
    if (previous.current !== active) {
      main.current?.focus();
      previous.current = active;
    }
  }, [active]);

  return (
    <div className={active==='explore'?'game-shell exploration-shell':'game-shell'}>
      <button className="skip-link" onClick={() => main.current?.focus()}>跳至主要內容</button>
      <header className="game-header">
        <div className="brand">
          <span aria-hidden="true" className="brand-mark">◈</span>
          <div><strong>{projectInfo.name}</strong><small>文明紀元 / EPOCH</small></div>
        </div>
        <span className="version-tag">{releaseChannel.toUpperCase()} · {projectInfo.version}</span>
      </header>
      {active !== 'explore' && <GameNavigation active={active} />}
      <main id="main-content" className="game-main" tabIndex={-1} ref={main}>
        {children}
      </main>
      <footer className="game-footer">{channelLabels[releaseChannel]} · 本機存檔 · 線上帳號尚未啟用</footer>
    </div>
  );
}
