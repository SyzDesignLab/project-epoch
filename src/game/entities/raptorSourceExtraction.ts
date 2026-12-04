/** Original-art candidate extraction only. Never used by live creature rendering. */
export const SOURCE_W=1619, SOURCE_H=971, CANDIDATE_SIZE=512;
export const CANDIDATE_ANCHOR={x:256,y:384} as const;
export const SOURCE_POSES=[
 {direction:'N',x:0,width:324,footX:170,footY:305},
 {direction:'NE',x:324,width:324,footX:185,footY:305},
 {direction:'W',x:648,width:324,footX:145,footY:305},
 {direction:'SW',x:972,width:324,footX:151,footY:305},
 {direction:'S',x:1296,width:323,footX:158,footY:305},
] as const;
/** Strong primary red/yellow corruption, not ordinary muted tan plumage. */
export function isSourceFringe(r:number,g:number,b:number):boolean{
 return (r>=180&&r-g>=100&&r-b>=100)||(r>=180&&g>=160&&Math.min(r,g)-b>=120);
}
/** Preserve original retained pixels; remove obvious fringe, tiny alpha and detached components. */
export function cleanSourcePixels(data:Uint8ClampedArray,w:number,h:number):void{
 if(w*h*4!==data.length||w<1||h<1)throw new Error('Invalid source crop');
 for(let i=0;i<data.length;i+=4){
  if(data[i+3]!<24||isSourceFringe(data[i]!,data[i+1]!,data[i+2]!))data.fill(0,i,i+4);
 }
 const seen=new Uint8Array(w*h),queue=new Int32Array(w*h);let largest:number[]=[];
 for(let start=0;start<w*h;start++){
  if(seen[start]||!data[start*4+3])continue;
  let read=0,end=1;queue[0]=start;seen[start]=1;
  while(read<end){
   const p=queue[read++]!,x=p%w,y=Math.floor(p/w);
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
    if(!dx&&!dy)continue;
    const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=w||ny>=h)continue;
    const next=ny*w+nx;if(seen[next]||!data[next*4+3])continue;
    seen[next]=1;queue[end++]=next;
   }
  }
  if(end>largest.length)largest=Array.from(queue.subarray(0,end));
 }
 if(largest.length===0)throw new Error('Empty source pose');
 const keep=new Uint8Array(w*h);for(const p of largest)keep[p]=1;
 for(let p=0;p<w*h;p++)if(!keep[p])data.fill(0,p*4,p*4+4);
}
export function extractSourceCandidates(image:HTMLImageElement):Record<string,string>{
 if(image.naturalWidth!==SOURCE_W||image.naturalHeight!==SOURCE_H)throw new Error('Unexpected original reference dimensions');
 const result:Record<string,string>={};
 for(const pose of SOURCE_POSES){
  const crop=document.createElement('canvas');crop.width=pose.width;crop.height=320;
  const ctx=crop.getContext('2d',{willReadFrequently:true});if(!ctx)throw new Error('Canvas unavailable');
  ctx.drawImage(image,pose.x,0,pose.width,320,0,0,pose.width,320);
  const pixels=ctx.getImageData(0,0,pose.width,320);cleanSourcePixels(pixels.data,pose.width,320);
  ctx.putImageData(pixels,0,0);
  const out=document.createElement('canvas');out.width=CANDIDATE_SIZE;out.height=CANDIDATE_SIZE;
  const dest=out.getContext('2d');if(!dest)throw new Error('Canvas unavailable');
  dest.imageSmoothingEnabled=false;
  dest.drawImage(crop,CANDIDATE_ANCHOR.x-pose.footX,CANDIDATE_ANCHOR.y-pose.footY);
  result[pose.direction]=out.toDataURL('image/png');
 }
 return result;
}
