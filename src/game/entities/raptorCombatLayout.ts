/** Separate the delivered landscape sheet without resampling or stretching.
 * The approved square layout remains unchanged. */
export const COMBAT_LANDSCAPE_WIDTH=1536;
export const COMBAT_LANDSCAPE_HEIGHT=1024;
import {RAPTOR_SIZE_STANDARD} from './raptorSizeStandard';
export const COMBAT_PACKED_CELL=RAPTOR_SIZE_STANDARD.packedCell;
// Source rows: alert, run, bite, mixed tail/hurt. Logical slots remain
// A07–A10. The one available hurt pose is intentionally held, not fabricated.
export const LANDSCAPE_COMBAT_ORDER=[4,5,6,7,8,9,10,11,12,13,14,3,15,15,15,15] as const;
export interface CombatComponent {id:number;left:number;top:number;right:number;bottom:number;footX:number;count:number}
export function combatComponents(data:Uint8ClampedArray,width:number,height:number){
 const total=width*height;
 if(width<=0||height<=0||data.length!==total*4)return undefined;
 const labels=new Int32Array(total),queue=new Int32Array(total);
 const parts:CombatComponent[]=[];
 let id=0;
 for(let start=0;start<total;start++){
  if(labels[start]||data[start*4+3]!<=32)continue;
  id++;let read=0,end=1;queue[0]=start;labels[start]=id;
  let left=width,top=height,right=0,bottom=0;
  const add=(p:number)=>{if(!labels[p]&&data[p*4+3]!>32){labels[p]=id;queue[end++]=p;}};
  while(read<end){
   const p=queue[read++]!,x=p%width,y=Math.floor(p/width);
   left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
   if(x>0)add(p-1);if(x+1<width)add(p+1);if(y>0)add(p-width);if(y+1<height)add(p+width);
  }
  if(end<Math.max(20,total/1000))continue;
  let footLeft=width,footRight=0;
  const band=Math.max(2,Math.round((bottom-top+1)*.06));
  for(let i=0;i<end;i++){const p=queue[i]!,x=p%width,y=Math.floor(p/width);if(y>=bottom-band){footLeft=Math.min(footLeft,x);footRight=Math.max(footRight,x);}}
  parts.push({id,left,top,right,bottom,footX:Math.round((footLeft+footRight)/2),count:end});
 }
 if(parts.length!==16)return undefined;
 // Assign by center to the four rows and columns, rejecting ambiguity.
 const ordered:(CombatComponent|undefined)[]=Array(16).fill(undefined);
 for(const p of parts){
  const col=Math.floor((p.left+p.right+1)/2/(width/4)),row=Math.floor((p.top+p.bottom+1)/2/(height/4)),i=row*4+col;
  if(i<0||i>=16||ordered[i])return undefined;ordered[i]=p;
 }
 if(ordered.some(p=>!p))return undefined;
 return {labels,parts:ordered as CombatComponent[]};
}
export function packCombatComponent(data:Uint8ClampedArray,width:number,height:number,labels:Int32Array,part:CombatComponent,size:number=COMBAT_PACKED_CELL){
 const footY=Math.floor(size*248/256)-1,dx=Math.floor(size/2)-part.footX,dy=footY-part.bottom;
 // Refuse clipped figures, including a one-pixel antialias margin.
 if(part.left+dx<2||part.right+dx>=size-2||part.top+dy<2||part.bottom+dy>=size-2)return undefined;
 const result=new Uint8ClampedArray(size*size*4);
 for(let y=Math.max(0,part.top-1);y<=Math.min(height-1,part.bottom+1);y++)for(let x=Math.max(0,part.left-1);x<=Math.min(width-1,part.right+1);x++){
  const p=y*width+x,k=p*4;
  if(!data[k+3])continue;
  let belongs=labels[p]===part.id;
  if(!belongs&&labels[p]===0){for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const xx=x+i,yy=y+j;if(xx>=0&&xx<width&&yy>=0&&yy<height&&labels[yy*width+xx]===part.id)belongs=true;}}
  if(belongs)result.set(data.subarray(k,k+4),((y+dy)*size+x+dx)*4);
 }
 return result;
}
