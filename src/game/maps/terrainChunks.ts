import type {WorldBounds,WorldPoint} from '../config/dimensions';
import {VIEW_WIDTH,VIEW_HEIGHT} from '../config/renderResolution';
export const CHUNK_SIZE=480;
export function visibleTerrainChunks(origin:WorldPoint,bounds:WorldBounds){
 const result:{x:number;y:number;width:number;height:number;key:string}[]=[];
 const margin=96;
 for(let row=Math.max(0,Math.floor((origin.y-margin)/CHUNK_SIZE));row<=Math.min(Math.ceil(bounds.height/CHUNK_SIZE)-1,Math.floor((origin.y+VIEW_HEIGHT+margin)/CHUNK_SIZE));row++){
  for(let col=Math.max(0,Math.floor((origin.x-margin)/CHUNK_SIZE));col<=Math.min(Math.ceil(bounds.width/CHUNK_SIZE)-1,Math.floor((origin.x+VIEW_WIDTH+margin)/CHUNK_SIZE));col++){
   const x=col*CHUNK_SIZE,y=row*CHUNK_SIZE;
   result.push({x,y,width:Math.min(CHUNK_SIZE,bounds.width-x),height:Math.min(CHUNK_SIZE,bounds.height-y),key:`terrain.chunk.${col}.${row}`});
  }
 }
 return result;
}
