import { Panel } from '../components/ui/Panel';
import { GameViewport } from '../features/explore/components/GameViewport';
import { routeHref } from '../app/navigation';

export function ExplorePage() {
  return (
    <div className="page-stack">
      <div className="page-heading">
        <span className="eyebrow">SYSTEM / EXPLORATION</span>
        <h1>原始時代 · 探索場景</h1>
        <p className="muted">Phaser 2D 引擎開發預覽</p>
      </div>
      <Panel>
        <span className="preview-tag">引擎測試 · 尚未開放冒險</span>
        <GameViewport />
        <p>角色移動、碰撞、採集與戰鬥將於後續批次加入。目前圖形為暫時測試素材。</p>
        <a className="action-link" href={routeHref('home')}>返回據點</a>
      </Panel>
    </div>
  );
}
