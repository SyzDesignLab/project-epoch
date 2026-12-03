import type {EnemyMode,EnemyState} from './enemyAI';
import type {ResourceNode} from '../../data/resourceNodes';
import type {CombatState} from './combat';
import type {WorldPoint} from '../config/dimensions';
import {VIEW_WIDTH} from '../config/renderResolution';
import {projectWorld} from './camera';
export const HUD_RANGE={creature:160,npc:90,minimap:240} as const;
export type HudTargetKind='hostile'|'neutral'|'npc';
export interface HudTarget {readonly id:string;readonly kind:HudTargetKind;readonly position:WorldPoint;readonly visible?:boolean}
export const HUD_MARKER_COLORS={hostile:'#ff405d',neutral:'#5ee778',npc:'#b270f3'} as const;
export function nearestHudTarget<T extends HudTarget>(player:WorldPoint,targets:readonly T[]):T|undefined {
  let best:T|undefined;let distance=Infinity;
  for(const target of targets){
    const d=Math.hypot(target.position.x-player.x,target.position.y-player.y);
    if(target.visible===false||!Number.isFinite(d)||d>HUD_RANGE[target.kind==='npc'?'npc':'creature']||d>=distance)continue;
    best=target;distance=d;
  }
  return best;
}
/** Fixed north-up, world +y is south; no resource or withdrawal marker types. */
export function radarPoint(player:WorldPoint,target:WorldPoint,radius=HUD_RANGE.minimap){
  const dx=target.x-player.x,dy=target.y-player.y;
  if(!Number.isFinite(dx)||!Number.isFinite(dy)||!Number.isFinite(radius)||radius<=0||Math.hypot(dx,dy)>radius)return undefined;
  return {x:50+dx/radius*44,y:50+dy/radius*44};
}

/** Head offset uses the logical camera viewport, not the full world. */
export function creatureHeadAnchor(point:WorldPoint,radius:number){
 return {x:point.x/VIEW_WIDTH*100,y:(point.y-Math.max(radius+12,50))/VIEW_WIDTH*100};
}

export type LockStyle='idle'|'neutral'|'alert'|'attack'|'npc'|'gather'|'pickup'|'interact'|'unavailable';
export const LOCK_COLORS:Record<LockStyle,string>={
 idle:'#a9bac9',neutral:'#35f1ef',alert:'#ffe451',attack:'#ff398d',npc:'#c17cff',
 gather:'#39f4c2',pickup:'#42d8ff',interact:'#c17cff',unavailable:'#a9bac9',
};
export function hostileLockStyle(mode:EnemyMode,preparing=false):'alert'|'attack'|undefined{
 if(mode==='defeated')return undefined;
 return mode==='chase'&&!preparing?'attack':'alert';
}
export function worldLockAnchor(point:WorldPoint,size:number){
 return {x:point.x/VIEW_WIDTH*100,y:point.y/VIEW_WIDTH*100,size:size/VIEW_WIDTH*100};
}
/** Prefer the actual gather target; gray is only a proximity hint, never permission to gather. */
export function resourceLockTarget(position:WorldPoint,nodes:readonly ResourceNode[],gathered:readonly string[],nearby:ResourceNode|undefined,canGather:boolean){
 if(nearby&&!gathered.includes(nearby.id))return {node:nearby,style:canGather?'gather' as const:'unavailable' as const};
 let node:ResourceNode|undefined,distance=105;
 for(const candidate of nodes){
  const d=Math.hypot(candidate.x-position.x,candidate.y-position.y);
  if(!gathered.includes(candidate.id)&&d<distance){node=candidate;distance=d;}
 }
 return node?{node,style:'unavailable' as const}:undefined;
}

/** Visibility changes also flush the low-frequency semantic HUD snapshot immediately. */
export function enemyOverlayVisible(state:CombatState):boolean{
 return state.enemy.mode!=='defeated'&&state.enemy.health.current>0&&
   Math.hypot(state.position.x-state.enemy.position.x,state.position.y-state.enemy.position.y)<=HUD_RANGE.creature;
}
/** Frame-synchronous projection, shared by all moving world overlays. */
export function enemyFramePosition(point:WorldPoint,origin:WorldPoint={x:0,y:0}){
 const projected=projectWorld(point,origin);
 return {x:projected.x/VIEW_WIDTH*100+'cqw',y:projected.y/VIEW_WIDTH*100+'cqw'};
}
/** Keep the material card beside its own lock, away from the closest horizontal edge. */
export function resourceInfoAnchor(node:WorldPoint,origin:WorldPoint={x:0,y:0}){
 const right=node.x-origin.x<=VIEW_WIDTH/2;
 return {side:right?'right' as const:'left' as const,x:(node.x+(right?44:-44))/VIEW_WIDTH*100,y:node.y/VIEW_WIDTH*100};
}

export function hostileStateLabel(state:EnemyState):string{
 if(state.mode==='chase'){
  if((state.alertLeft??0)>0)return '警戒中';
  if(state.strike)return state.strike.recoveryLeft>0?'攻擊後搖':state.strike.kind==='tail'?'準備甩尾':'準備咬擊';
  return '攻擊中';
 }
 if(state.mode==='return')return (state.calmLeft??0)>0?'解除警戒':'返回領地';
 return '未警戒';
}

/** Hostile readout wins even during patrol; resource lock and gather eligibility are independent. */
export function resourceCardVisible(state:CombatState):boolean{return !enemyOverlayVisible(state);}
