import { WORLD_WIDTH, WORLD_HEIGHT } from '../config/dimensions';
export interface TerrainPatch {x:number;y:number;radiusX:number;radiusY:number;kind:'moss'|'litter'}
export interface RoadSample {x:number;y:number;halfWidth:number}
export function terrainLayout(seed:number){
 let value=(seed^0x54a6c321)>>>0;
 const rand=()=>{value=(Math.imul(value,1664525)+1013904223)>>>0;return value/4294967296;};
 const phase=rand()*Math.PI*2,phase2=rand()*Math.PI*2;
 const patches:TerrainPatch[]=Array.from({length:11},(_,i)=>({x:rand()*WORLD_WIDTH,y:rand()*WORLD_HEIGHT,radiusX:60+rand()*105,radiusY:45+rand()*85,kind:i%3===0?'litter':'moss'}));
 const road:RoadSample[]=Array.from({length:121},(_,i)=>{
  const x=i*WORLD_WIDTH/120,relative=x-WORLD_WIDTH/2;
  const y=WORLD_HEIGHT/2+62*(Math.sin(relative/165+phase)-Math.sin(phase))+19*(Math.sin(relative/70+phase2)-Math.sin(phase2));
  return {x,y,halfWidth:47+10*Math.sin(x/56+phase2)+4*Math.sin(x/12+phase)};
 });
 return {patches,road};
}
