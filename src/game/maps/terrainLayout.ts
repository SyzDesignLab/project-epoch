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

export type GroundKind='fern'|TerrainPatch['kind'];
const groundLabels:Record<GroundKind,string>={fern:'蕨林草地',moss:'苔蘚地',litter:'林下腐植土',dirt:'天然裸土'};
/** Same contour and paint order as CretaceousTerrain; feathered edges are classified by their logical polygon. */
export function terrainKindAt(point:{x:number;y:number},patches:readonly TerrainPatch[]):GroundKind{
 for(let i=patches.length-1;i>=0;i--){
  const patch=patches[i]!;
  if(Math.abs(point.x-patch.x)>patch.radiusX*1.2||Math.abs(point.y-patch.y)>patch.radiusY*1.2)continue;
  const polygon=patchOutline(patch);
  let inside=false;
  for(let j=0,k=polygon.length-1;j<polygon.length;k=j++){
   const a=polygon[j]!,b=polygon[k]!;
   if((a.y>point.y)!==(b.y>point.y)&&point.x<(b.x-a.x)*(point.y-a.y)/(b.y-a.y)+a.x)inside=!inside;
  }
  if(inside)return patch.kind;
 }
 return 'fern';
}
export function terrainLabelAt(point:{x:number;y:number},patches:readonly TerrainPatch[]):string{
 return groundLabels[terrainKindAt(point,patches)];
}

/** Region patches share one world coordinate system; no individual tile resets. */
export function expeditionTerrainLayout(seed:number,width:number,height:number):{patches:TerrainPatch[]}{
 const patches:TerrainPatch[]=[];
 for(let y=0;y<height;y+=WORLD_HEIGHT)for(let x=0;x<width;x+=WORLD_WIDTH){
  const local=terrainLayout((seed^Math.imul(x+1,73856093)^Math.imul(y+1,19349663))>>>0);
  for(const p of local.patches)if(p.x+x<width&&p.y+y<height)patches.push({...p,x:p.x+x,y:p.y+y});
 }
 return {patches};
}

/** World-space organic fringe: small overlapping leaf-shaped islands, not a Gaussian outline.
 * All samples use absolute coordinates so adjacent texture chunks agree.
 */
export function terrainBlendAlpha(p:TerrainPatch,x:number,y:number){
 const dx=(x-p.x)/p.radiusX,dy=(y-p.y)/p.radiusY;
 const angle=Math.atan2(dy,dx),r=Math.hypot(dx,dy);
 const outline=1+.11*Math.sin(angle*3+p.phase)+.065*Math.sin(angle*7+p.phase2)+.025*Math.sin(angle*13+p.phase);
 const signed=(outline-r)*Math.min(p.radiusX,p.radiusY);
 const noise=7*Math.sin(x*.119+y*.081+p.phase)*Math.cos(y*.173-x*.041)+4*Math.sin(x*.39+y*.27+p.phase2)+3*Math.cos(x*.61-y*.22);
 const edge= p.kind==='dirt'?14:25;
 const t=Math.max(0,Math.min(1,(signed+noise+edge*.55)/edge));
 return t*t*(3-2*t);
}
