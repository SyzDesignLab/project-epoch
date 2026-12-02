import type {WorldPoint,WorldBounds} from '../config/dimensions';
export const EVE_DEFAULT_SKIN='eve.white.00' as const;
export const EVE_SCAN_DURATION=2200;
export const EVE_REDUCED_SCAN_DURATION=300;
export interface EvePose{readonly position:WorldPoint;readonly seconds:number;readonly moving:number;readonly tilt:number}
export function eveTarget(player:WorldPoint,facing:WorldPoint,bounds?:WorldBounds):WorldPoint{
 const length=Math.hypot(facing.x,facing.y)||1,dx=facing.x/length,dy=facing.y/length;
 let x=player.x-dx*24+dy*31,y=player.y-dy*24-dx*31;
 if(bounds){
  x=Math.max(14,Math.min(bounds.width-14,x));y=Math.max(14,Math.min(bounds.height-14,y));
  if(bounds.circle){
   const c=bounds.circle.center,r=bounds.circle.radius-14,dist=Math.hypot(x-c.x,y-c.y);
   if(dist>r){x=c.x+(x-c.x)*r/dist;y=c.y+(y-c.y)*r/dist;}
  }
 }
 return {x,y};
}
export function initialEvePose(player:WorldPoint,facing:WorldPoint,bounds?:WorldBounds):EvePose{
 return {position:eveTarget(player,facing,bounds),seconds:0,moving:0,tilt:0};
}
export function stepEve(previous:EvePose,player:WorldPoint,facing:WorldPoint,deltaMs:number,bounds?:WorldBounds):EvePose{
 const dt=Math.max(0,Math.min(100,Number.isFinite(deltaMs)?deltaMs:0))/1000;
 const target=eveTarget(player,facing,bounds);
 const distance=Math.hypot(target.x-previous.position.x,target.y-previous.position.y);
 const blend=distance>180?1:1-Math.exp(-dt*8);
 const x=previous.position.x+(target.x-previous.position.x)*blend,y=previous.position.y+(target.y-previous.position.y)*blend;
 const moving=Math.min(1,distance/32);
 return {position:{x,y},seconds:previous.seconds+dt,moving,tilt:previous.tilt+((target.x-previous.position.x)*.004-previous.tilt)*blend};
}
export function eveScanProgress(elapsed:number,duration=EVE_SCAN_DURATION):number{return Math.max(0,Math.min(1,elapsed/duration));}
export function eveScanPhase(progress:number):'deploy'|'scan'|'complete'{
 return progress<.18?'deploy':progress<.86?'scan':'complete';
}
export function eveScanRadius(progress:number,bounds:WorldBounds):number{
 return Math.hypot(bounds.width,bounds.height)*Math.max(0,Math.min(1,(progress-.18)/.68));
}
