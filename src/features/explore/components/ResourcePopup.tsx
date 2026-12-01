import type { ResourceNode } from '../../../data/resourceNodes';
import { gameCatalog } from '../../../data/catalog';
import { resourceInfoAnchor } from '../../../game/systems/hud';
import { categoryLabels } from '../../inventory/logic/presentation';
import { HudArt } from './HudArt';

/** Reuse the original creature panel silhouette, tint its art only, and attach to the actual resource lock. */
export function ResourcePopup({ node, available }: { node: ResourceNode; available:boolean }) {
 const definition=gameCatalog.items.get(node.itemId);
 if(!definition)return null;
 const anchor=resourceInfoAnchor(node);
 return <aside className="resource-info-world" data-side={anchor.side} data-resource-id={node.id} aria-label="附近資源詳情" style={{left:anchor.x+'%',top:anchor.y+'cqw'}}>
  <HudArt name="creature-alert" className="resource-info-art"/>
  <strong>{definition.name} ×{node.quantity}</strong>
  <small>普通 · {categoryLabels[definition.category]} · {gameCatalog.eras.get(definition.originEra)?.name}</small>
  <small className="resource-info-action">{available?'可採集 · E／互動鍵':'暫不可採集'}</small>
 </aside>;
}
