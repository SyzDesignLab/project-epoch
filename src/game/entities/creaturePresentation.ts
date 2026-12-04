import type {WorldPoint} from '../config/dimensions';
import {RAPTOR_SIZE_STANDARD as SIZE} from './raptorSizeStandard';
export interface CreatureHudAnchors {readonly lock:WorldPoint;readonly card:WorldPoint}
/** Fixed body-relative HUD offsets, independent of feather extension and atlas padding.
 * Simulation collision and attack ranges remain untouched. */
export function creatureHudAnchors(position:WorldPoint,radius:number,paintedRaptor:boolean,mirrored=false):CreatureHudAnchors{
 if(!paintedRaptor)return {lock:position,card:{x:position.x,y:position.y-Math.max(radius+12,50)}};
 const x=position.x+SIZE.lockOffsetX*(mirrored?-1:1);
 const ground=position.y+radius*SIZE.footGroundRadiusFactor;
 return {lock:{x,y:ground-SIZE.lockAboveFoot},card:{x,y:ground-SIZE.cardAboveFoot}};
}
