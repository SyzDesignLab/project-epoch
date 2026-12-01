import type {EnemyMode} from './enemyAI';
import type {ResourceNode} from '../../data/resourceNodes';
import type {CombatState} from './combat';
import {WORLD_WIDTH,WORLD_HEIGHT,type WorldPoint} from '../config/dimensions';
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

/** Fixed full-world camera preview. Leave room above the existing health/windup bars. */
export function creatureHeadAnchor(point:WorldPoint,radius:number){
 return {x:point.x/WORLD_WIDTH*100,y:(point.y-Math.max(radius+12,50))/WORLD_WIDTH*100};
}

export type LockStyle='idle'|'neutral'|'alert'|'attack'|'npc'|'gather'|'pickup'|'interact'|'unavailable';
export const LOCK_COLORS:Record<LockStyle,string>={
 idle:'#a9bac9',neutral:'#35f1ef',alert:'#ffe451',attack:'#ff398d',npc:'#c17cff',
 gather:'#39f4c2',pickup:'#42d8ff',interact:'#c17cff',unavailable:'#a9bac9',
};
export function hostileLockStyle(mode:EnemyMode):'alert'|'attack'|undefined{
 if(mode==='defeated')return undefined;
 return mode==='chase'?'attack':'alert';
}
export function worldLockAnchor(point:WorldPoint,size:number){
 return {x:point.x/WORLD_WIDTH*100,y:point.y/WORLD_WIDTH*100,size:size/WORLD_WIDTH*100};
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
/** Same world-to-width projection as the current fixed 16:9 canvas. */
export function enemyFramePosition(point:WorldPoint){
 return {x:point.x/WORLD_WIDTH*100+'cqw',y:point.y/WORLD_WIDTH*100+'cqw'};
}
/** Keep the material card beside its own lock, away from the closest horizontal edge. */
export function resourceInfoAnchor(node:WorldPoint){
 const right=node.x<=WORLD_WIDTH/2;
 return {side:right?'right' as const:'left' as const,x:(node.x+(right?44:-44))/WORLD_WIDTH*100,
  y:Math.max(64,Math.min(WORLD_HEIGHT-64,node.y))/WORLD_WIDTH*100};
}
