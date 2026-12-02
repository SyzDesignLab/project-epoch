import {LEGACY_BOUNDS,type WorldPoint} from '../config/dimensions';
import type {PrimitiveMap} from '../maps/primitiveMap';
import {isWalkable} from './movement';
export interface Plant extends WorldPoint{readonly id:number;readonly size:number;readonly phase:number;readonly kind:'fern'|'grass'|'shrub'}
export function vegetationLayout(map:PrimitiveMap):Plant[]{
 if(map.era==='ancient')return [];
 const bounds=map.bounds??LEGACY_BOUNDS;
 let seed=(map.seed^0x96dcb721)>>>0;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const plants:Plant[]=[];
 for(let y=65;y<bounds.height-45;y+=105)for(let x=65;x<bounds.width-45;x+=105){
  const p={x:x+(rand()-.5)*65,y:y+(rand()-.5)*65};
  const size=22+rand()*19,phase=rand()*Math.PI*2,kind=rand()<.22?'shrub':rand()<.55?'fern':'grass';
  if(!isWalkable(p,map.obstacles,bounds)||Math.hypot(p.x-map.spawn.x,p.y-map.spawn.y)<35||map.resources.some(n=>Math.hypot(p.x-n.x,p.y-n.y)<38))continue;
  plants.push({...p,id:plants.length,size,phase,kind});
 }
 return plants;
}
export interface PlantPose{readonly bend:number;readonly squash:number}
export const restingPose:PlantPose={bend:0,squash:1};
export function plantPose(plant:Plant,previous:PlantPose,player:WorldPoint,movement:WorldPoint,seconds:number,deltaMs:number):PlantPose{
 const radius=plant.size*.65+17;
 const distance=Math.hypot(player.x-plant.x,player.y-plant.y);
 const contact=Math.max(0,1-distance/radius);
 const speed=Math.hypot(movement.x,movement.y);
 const direction=speed>.001?movement.x/speed:Math.sign(player.x-plant.x);
 const target=Math.sin(seconds*1.8+plant.phase)*.055+direction*contact*.65;
 const blend=1-Math.exp(-Math.max(0,Math.min(deltaMs,100))/(contact>0?65:220));
 return {bend:previous.bend+(target-previous.bend)*blend,squash:previous.squash+(1-contact*.38-previous.squash)*blend};
}
