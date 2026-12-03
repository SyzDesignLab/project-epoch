import {scanSample} from '../../../core/biosafety/edenEye';
import type { WorldPoint } from '../../../game/config/dimensions';
import type { ResourceNode } from '../../../data/resourceNodes';
import { gameCatalog } from '../../../data/catalog';
import { resourceInfoAnchor } from '../../../game/systems/hud';
import { categoryLabels } from '../../inventory/logic/presentation';
import {ItemIcon} from '../../../components/ui/ItemIcon';
import {categoryIcons} from '../../inventory/logic/presentation';
import {HudArt} from './HudArt';
import {EdenScanReadout} from './EdenScanReadout';

/** Terminal follows the actual resource lock; no baked text or stretched background art. */
export function ResourcePopup({ node, available, cameraOrigin={x:0,y:0} }: { node: ResourceNode; available:boolean;cameraOrigin?:WorldPoint }) {
 const definition=gameCatalog.items.get(node.itemId);
 if(!definition)return null;
 const scan=scanSample(node.itemId);
 const anchor=resourceInfoAnchor(node,cameraOrigin);
 return <aside className="resource-info-world eden-world-card" data-side={anchor.side} data-resource-id={node.id} data-world-x={node.x} data-world-y={node.y} data-gather-available={available} aria-label="附近資源詳情" style={{left:'clamp(0px,calc('+anchor.x+'% - var(--camera-x,0cqw) - var(--card-shift,0px)),calc(100% - min(30cqw,360px)))',top:'clamp(min(11cqw,132px),calc('+anchor.y+'cqw - var(--camera-y,0cqw)),calc(100% - min(11cqw,132px)))'}}>
  <HudArt name="creature-alert" className="resource-info-art eden-original-frame"/>
  <EdenScanReadout compact sampleId={definition.id} name={definition.name} meta={'普通 · '+categoryLabels[definition.category]+' · '+(gameCatalog.eras.get(definition.originEra)?.name??'未知')} scan={scan} icon={<ItemIcon id={definition.id} fallback={categoryIcons[definition.category]} size={48}/>} action={available?'可採集 · E／互動鍵':'暫不可採集'}/>
 </aside>;
}
