import {RAPTOR_SIZE_STANDARD} from '../../../game/entities/raptorSizeStandard';
import {enemyPreparing} from '../../../game/systems/enemyAI';
import { ResourcePopup } from './ResourcePopup';
import type { CombatState } from '../../../game/systems/combat';
import type { PrimitiveMap } from '../../../game/maps/primitiveMap';
import type { ResourceNode } from '../../../data/resourceNodes';
import type { WorldPoint } from '../../../game/config/dimensions';
import { LOCK_COLORS, hostileLockStyle, hostileStateLabel, nearestHudTarget, resourceLockTarget, resourceCardVisible, worldLockAnchor, type LockStyle } from '../../../game/systems/hud';

/** Vector reconstruction of approved concept; no external PNG, lettering or opaque background. */
export function LockArt({variant,compact=false}:{variant:LockStyle;compact?:boolean}){
 const color=LOCK_COLORS[variant];
 const corners='M8 31V17L17 8H31 M69 8H83L92 17V31 M92 69V83L83 92H69 M31 92H17L8 83V69';
 return <svg viewBox="0 0 100 100" className="lock-art" aria-hidden="true" style={{color}}>
  <path className="lock-edge" d={corners} fill="none" stroke="currentColor" strokeWidth={compact?2.7:3.8} strokeLinejoin="miter"/>
  <path d="M11 30V18L18 11H30 M70 11H82L89 18V30 M89 70V82L82 89H70 M30 89H18L11 82V70" fill="none" stroke="#ecffff" strokeWidth=".7" opacity=".8"/>
  <path d="M44 8H56 M44 92H56 M8 44V56 M92 44V56" fill="none" stroke="currentColor" strokeWidth=".7" opacity=".48"/>
  {!compact&&<path d="M75 8L81 3H86L80 8Z M83 8L89 3H94L88 8Z M67 8L73 3H78L72 8Z" fill="currentColor"/>}
  <path className="lock-cross" d="M43 50H57 M50 43V57" fill="none" stroke="currentColor" strokeWidth="1.1"/>
  {variant!=='idle'&&variant!=='unavailable'&&<path className="lock-scan" d="M14 18H86" stroke="currentColor" strokeWidth=".7" opacity="0"/>}
 </svg>;
}
function WorldLock({point,size,variant,compact=false,label}:{point:WorldPoint;size:number;variant:LockStyle;compact?:boolean;label:string}){
 const anchor=worldLockAnchor(point,size);
 return <div className={'world-lock '+(compact?'world-lock-compact':'world-lock-creature')} data-lock-state={variant} role="img" aria-label={label} style={compact?{left:'calc('+anchor.x+'% - var(--camera-x,0cqw))',top:'calc('+anchor.y+'cqw - var(--camera-y,0cqw))',width:anchor.size+'%'}:{width:anchor.size+'%'}}>
  <LockArt key={variant} variant={variant} compact={compact}/>
 </div>;
}
export function TargetLocks({combat,map,gathered,collectedByNode,nearby,canGather,cameraOrigin}:{cameraOrigin:WorldPoint;combat:CombatState;map:PrimitiveMap;gathered:readonly string[];collectedByNode?:Readonly<Record<string,number>>;nearby:ResourceNode|undefined;canGather:boolean}){
 const variant=hostileLockStyle(combat.enemy.mode,enemyPreparing(combat.enemy));
 const enemy=nearestHudTarget(combat.position,[{id:map.enemy.id,kind:'hostile' as const,position:combat.enemy.position,visible:variant!==undefined&&combat.enemy.health.current>0}]);
 const resource=resourceLockTarget(combat.position,map.resources,gathered,nearby,canGather);
 return <div className="world-lock-layer">
  {enemy&&variant&&<WorldLock point={enemy.position} size={Math.max(RAPTOR_SIZE_STANDARD.lockSize,map.enemy.radius*2+24)} variant={variant} label={map.enemy.name+' '+hostileStateLabel(combat.enemy)}/>}
  {resource&&<div key={resource.node.id} data-resource-lock={resource.node.id}>
   <WorldLock point={{x:resource.node.x,y:resource.node.y-(resource.node.kind==='stone'?8:0)}} size={resource.node.kind==='stone'?70:56} variant={resource.style} compact label={resource.node.label+' '+(resource.style==='gather'?'可採集':'不可操作')}/>
   {resourceCardVisible(combat)&&<ResourcePopup cameraOrigin={cameraOrigin} node={{...resource.node,quantity:resource.node.quantity-(collectedByNode?.[resource.node.id]??0)}} available={resource.style==='gather'}/>}
  </div>}
 </div>;
}
