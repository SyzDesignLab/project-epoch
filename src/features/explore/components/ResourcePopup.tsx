import {scanSample} from '../../../core/biosafety/edenEye';
import type { WorldPoint } from '../../../game/config/dimensions';
import type { ResourceNode } from '../../../data/resourceNodes';
import { gameCatalog } from '../../../data/catalog';
import { resourceInfoAnchor } from '../../../game/systems/hud';
import { categoryLabels } from '../../inventory/logic/presentation';
import { HudArt } from './HudArt';

/** Reuse the original creature panel silhouette, tint its art only, and attach to the actual resource lock. */
export function ResourcePopup({ node, available, cameraOrigin={x:0,y:0} }: { node: ResourceNode; available:boolean;cameraOrigin?:WorldPoint }) {
 const definition=gameCatalog.items.get(node.itemId);
 if(!definition)return null;
 const scan=scanSample(node.itemId);
 const anchor=resourceInfoAnchor(node,cameraOrigin);
 return <aside className="resource-info-world" data-side={anchor.side} data-resource-id={node.id} aria-label="附近資源詳情" style={{left:'clamp(0px,calc('+anchor.x+'% - var(--camera-x,0cqw) - var(--card-shift,0px)),calc(100% - min(28cqw,340px)))',top:'clamp(min(7.5cqw,90px),calc('+anchor.y+'cqw - var(--camera-y,0cqw)),calc(100% - min(7.5cqw,90px)))'}}>
  <HudArt name="creature-alert" className="resource-info-art"/>
  <strong>{definition.name} ×{node.quantity}</strong>
  <small>普通 · {categoryLabels[definition.category]} · {gameCatalog.eras.get(definition.originEra)?.name}</small>
  <small className="eden-scan-line" data-safety-class={scan.level}>伊甸之眼 · CLASS {scan.level} · {scan.rule}（測試）</small>
  <small className="resource-info-action">{available?'可採集 · E／互動鍵':'暫不可採集'}</small>
 </aside>;
}
