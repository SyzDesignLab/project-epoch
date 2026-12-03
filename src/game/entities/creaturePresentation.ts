import type {WorldPoint} from '../config/dimensions';
import {RAPTOR_ATLAS} from './raptorAtlas';
export interface CreatureHudAnchors {readonly lock:WorldPoint;readonly card:WorldPoint}
/** Anatomical registration independent of transparent padding, tail feathers,
 * and individual animation frame bounds. Never used for hit detection. */
export function creatureHudAnchors(position:WorldPoint,radius:number,paintedRaptor:boolean,mirrored=false):CreatureHudAnchors{
 if(!paintedRaptor)return {lock:position,card:{x:position.x,y:position.y-Math.max(radius+12,50)}};
 const scale=RAPTOR_ATLAS.worldSize/RAPTOR_ATLAS.frameSize;
 const x=position.x+(68-RAPTOR_ATLAS.leftFootX*RAPTOR_ATLAS.frameSize)*scale*(mirrored?-1:1);
 const ground=position.y+radius*.7;
 return {lock:{x,y:ground+(108-RAPTOR_ATLAS.footY*RAPTOR_ATLAS.frameSize)*scale},
  card:{x,y:ground+(37-RAPTOR_ATLAS.footY*RAPTOR_ATLAS.frameSize)*scale-6}};
}
