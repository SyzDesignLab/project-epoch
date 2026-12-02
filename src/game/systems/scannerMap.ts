import {LEGACY_BOUNDS,type WorldPoint} from '../config/dimensions';
import type {PrimitiveMap} from '../maps/primitiveMap';
import {terrainLayout,expeditionTerrainLayout,terrainBlendAlpha} from '../maps/terrainLayout';
import type {CombatState} from './combat';
import {HUD_RANGE} from './hud';
const SCAN_STEP=20;
/** Sample the same feathered terrain field as the renderer, then extract iso-lines.
 * This is a coverage signal, NOT elevation, a road, or collision geometry.
 * No lines are invented from random points; overlapping ground patches merge into one field.
 */
function scanContours(map:PrimitiveMap){
 const bounds=map.bounds??LEGACY_BOUNDS;
 if(map.era==='ancient')return {contours:[],surface:[]};
 const patches=bounds.circle?expeditionTerrainLayout(map.seed,bounds.width,bounds.height).patches:terrainLayout(map.seed).patches;
 const nx=Math.ceil(bounds.width/SCAN_STEP),ny=Math.ceil(bounds.height/SCAN_STEP),stride=nx+1;
 const dx=bounds.width/nx,dy=bounds.height/ny;
 let field=new Float32Array(stride*(ny+1));
 for(const p of patches){
  const margin=32;
  const x0=Math.max(0,Math.floor((p.x-p.radiusX*1.25-margin)/dx)),x1=Math.min(nx,Math.ceil((p.x+p.radiusX*1.25+margin)/dx));
  const y0=Math.max(0,Math.floor((p.y-p.radiusY*1.25-margin)/dy)),y1=Math.min(ny,Math.ceil((p.y+p.radiusY*1.25+margin)/dy));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
   const i=y*stride+x,a=terrainBlendAlpha(p,x*dx,y*dy);
   field[i]=Math.max(field[i]!,a);
  }
 }
 // A compact smoothing kernel merges small overlapping islands rather than showing their original outlines.
 for(let pass=0;pass<2;pass++){
  const next=new Float32Array(field.length);
  for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++){
   let sum=0,weight=0;
   for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){
    const sx=x+ox,sy=y+oy;if(sx<0||sx>nx||sy<0||sy>ny)continue;
    const w=(ox===0?2:1)*(oy===0?2:1);sum+=field[sy*stride+sx]!*w;weight+=w;
   }
   next[y*stride+x]=sum/weight;
  }
  field=next;
 }
 // The broad channel models regional density; finer channels retain local scanner texture.
 const fine=field;
 let broad=field;
 for(let pass=0;pass<3;pass++){
  const next=new Float32Array(broad.length);
  for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++){
   let sum=0,count=0;
   for(let oy=-3;oy<=3;oy++)for(let ox=-3;ox<=3;ox++){
    const sx=x+ox,sy=y+oy;if(sx<0||sx>nx||sy<0||sy>ny)continue;
    sum+=broad[sy*stride+sx]!;count++;
   }
   next[y*stride+x]=sum/count;
  }
  broad=next;
 }
 // Low-opacity scanner return intensity; horizontally joined sampled cells, not a fabricated map texture.
 const surface=[.22,.48,.76].map((threshold,index)=>{
  const segments:string[]=[];
  for(let y=0;y<ny;y++){
   let begin=-1;
   for(let x=0;x<=nx;x++){
    const v=x<nx?(fine[y*stride+x]!+fine[y*stride+x+1]!+fine[(y+1)*stride+x]!+fine[(y+1)*stride+x+1]!)/4:0;
    if(v>=threshold&&begin<0)begin=x;
    if(v<threshold&&begin>=0){
     segments.push('M'+(begin*dx).toFixed(1)+' '+(y*dy).toFixed(1)+'h'+((x-begin)*dx).toFixed(1)+'v'+dy.toFixed(1)+'h-'+((x-begin)*dx).toFixed(1)+'Z');begin=-1;
    }
   }
  }
  return {index,d:segments.join('')};
 }).filter(p=>p.d.length>0);
 const levels=[{kind:'major' as const,level:.42,field:broad},{kind:'minor' as const,level:.38,field:fine},{kind:'detail' as const,level:.76,field:fine}];
 const contours=levels.map(({kind,level,field})=>{
  const segments:string[]=[];
  for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
   const points=[[x*dx,y*dy],[(x+1)*dx,y*dy],[(x+1)*dx,(y+1)*dy],[x*dx,(y+1)*dy]] as const;
   const values=[field[y*stride+x]!,field[y*stride+x+1]!,field[(y+1)*stride+x+1]!,field[(y+1)*stride+x]!];
   const crossings:(readonly [number,number])[]=[];
   for(let e=0;e<4;e++){
    const n=(e+1)%4,a=values[e]!,b=values[n]!;
    if((a>=level)===(b>=level))continue;
    const t=(level-a)/(b-a),p=points[e]!,q=points[n]!;
    crossings.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);
   }
   const line=(a:number,b:number)=>{const p=crossings[a]!,q=crossings[b]!;segments.push('M'+p[0].toFixed(1)+' '+p[1].toFixed(1)+'L'+q[0].toFixed(1)+' '+q[1].toFixed(1));};
   if(crossings.length===2)line(0,1);
   else if(crossings.length===4){
    const center=values.reduce((sum,v)=>sum+v,0)/4>=level;
    if(center===(values[0]!>=level)){line(0,1);line(2,3);}else{line(0,3);line(1,2);}
   }
  }
  return {kind,d:segments.join('')};
 }).filter(p=>p.d.length>0);
 return {contours,surface};
}
type ScannerGeometry={bounds:NonNullable<PrimitiveMap['bounds']>;obstacles:PrimitiveMap['obstacles']}&ReturnType<typeof scanContours>;
const geometryCache=new WeakMap<PrimitiveMap,ScannerGeometry>();
export function scannerGeometry(map:PrimitiveMap):ScannerGeometry{
 const cached=geometryCache.get(map);if(cached)return cached;
 const result={bounds:map.bounds??LEGACY_BOUNDS,...scanContours(map),obstacles:map.obstacles};
 geometryCache.set(map,result);return result;
}
export function scannerHostiles(map:PrimitiveMap,combat:CombatState,scope:'nearby'|'world'='nearby'){
 const enemies=combat.population?combat.population.filter(e=>e.state.health.current>0&&e.state.mode!=='defeated').map(e=>({id:e.definition.id,position:e.state.position})):combat.enemy.mode==='defeated'||combat.enemy.health.current<=0?[]:[{id:map.enemy.id,position:combat.enemy.position}];
 return scope==='world'?enemies:enemies.filter(e=>Math.hypot(e.position.x-combat.position.x,e.position.y-combat.position.y)<=HUD_RANGE.minimap);
}
export function scannerHeading(facing:WorldPoint){return Math.atan2(facing.x,-facing.y)*180/Math.PI;}
