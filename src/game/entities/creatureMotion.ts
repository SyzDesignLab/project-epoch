import type {WorldPoint} from '../config/dimensions';
export const CREATURE_DIRECTIONS=['E','SE','S','SW','W','NW','N','NE'] as const;
export type CreatureDirection=typeof CREATURE_DIRECTIONS[number];
export type CreatureMotion='idle'|'walk'|'look'|'chase'|'defeated';
export interface CreatureVisualState{readonly direction:CreatureDirection;readonly motion:CreatureMotion;readonly elapsed:number;readonly distance:number;readonly still:number}
export const initialCreatureVisual=():CreatureVisualState=>({direction:'SW',motion:'idle',elapsed:0,distance:0,still:0});
export function creatureDirection(previous:CreatureDirection,dx:number,dy:number):CreatureDirection{
 if(Math.hypot(dx,dy)<.01)return previous;
 const angle=Math.atan2(dy,dx),index=CREATURE_DIRECTIONS.indexOf(previous),center=index*Math.PI/4;
 const diff=Math.atan2(Math.sin(angle-center),Math.cos(angle-center));
 if(Math.abs(diff)<Math.PI/8+.10)return previous;
 return CREATURE_DIRECTIONS[(Math.round(angle/(Math.PI/4))+8)%8]!;
}
export function advanceCreatureVisual(s:CreatureVisualState,from:WorldPoint,to:WorldPoint,mode:'patrol'|'chase'|'return'|'defeated',delta:number,observing=false):CreatureVisualState{
 const dt=Number.isFinite(delta)?Math.max(0,Math.min(100,delta)):0;
 const dx=to.x-from.x,dy=to.y-from.y,dist=Math.hypot(dx,dy);
 const still=dist>.01?0:s.still+dt;
 const motion=mode==='defeated'?'defeated':mode==='chase'?(dist>.01?'chase':'idle'):dist>.01?'walk':observing||still%7000>5600?'look':'idle';
 return {direction:creatureDirection(s.direction,dx,dy),motion,elapsed:motion===s.motion?s.elapsed+dt:0,distance:s.distance+dist,still};
}
