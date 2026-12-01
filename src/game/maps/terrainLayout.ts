import { WORLD_WIDTH, WORLD_HEIGHT } from '../config/dimensions';
export interface TerrainPatch {x:number;y:number;radiusX:number;radiusY:number;kind:'moss'|'litter'|'dirt';phase:number;phase2:number}

/** Independent, natural ground patches. There is deliberately no road or trail generator. */
export function terrainLayout(seed:number){
 let value=(seed^0x54a6c321)>>>0;
 const rand=()=>{value=(Math.imul(value,1664525)+1013904223)>>>0;return value/4294967296;};
 const patch=(kind:TerrainPatch['kind'],x:number,y:number,radiusX:number,radiusY:number):TerrainPatch=>({kind,x,y,radiusX,radiusY,phase:rand()*Math.PI*2,phase2:rand()*Math.PI*2});
 const patches:TerrainPatch[]=Array.from({length:12},(_,i)=>patch(i%4===0?'litter':'moss',rand()*WORLD_WIDTH,rand()*WORLD_HEIGHT,65+rand()*92,42+rand()*68));
 // One small, independently jittered bare-soil patch per widely separated cell.
 // Keep each patch within its cell, including irregular contour and feather margin.
 for(let row=0;row<3;row++)for(let col=0;col<4;col++){
  if(rand()<.28)continue;
  const x=(col+.5)*WORLD_WIDTH/4+(rand()-.5)*48;
  const y=(row+.5)*WORLD_HEIGHT/3+(rand()-.5)*36;
  patches.push(patch('dirt',x,y,18+rand()*25,14+rand()*18));
 }
 return {patches};
}
export function patchOutline(patch:TerrainPatch){
 return Array.from({length:48},(_,i)=>{
  const angle=i*Math.PI*2/48;
  const scale=1+.11*Math.sin(angle*3+patch.phase)+.065*Math.sin(angle*7+patch.phase2)+.025*Math.sin(angle*13+patch.phase);
  return {x:patch.x+Math.cos(angle)*patch.radiusX*scale,y:patch.y+Math.sin(angle)*patch.radiusY*scale};
 });
}
