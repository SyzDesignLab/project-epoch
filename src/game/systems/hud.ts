import {WORLD_WIDTH,type WorldPoint} from '../config/dimensions';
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
