import type Phaser from 'phaser';
import {RAPTOR_ATLAS,hasRaptorArt} from './raptorAtlas';
/** Preserve eight illustrated leg key poses. Additional poses use local anatomical
 * displacement, not whole-sprite rotation, scaling or sliding. */
export const RAPTOR_GAIT={key:'raptor.walk.sw.v3',frames:32,columns:8,stride:36} as const;
export function raptorGaitFrame(distance:number,chasing=false):number{
 const stride=chasing?48:RAPTOR_GAIT.stride;
 const n=Number.isFinite(distance)?Math.max(0,distance):0;
 return Math.min(RAPTOR_GAIT.frames-1,Math.floor(n%stride/stride*RAPTOR_GAIT.frames));
}
export function gaitOffsets(phase:number){
 const a=phase*Math.PI*2,s=Math.sin(a+.8),c=Math.cos(a+.8);
 // Two-beat head/body counter-motion, opposite forelimb swing, and a
 // delayed tail-tip sweep. Tail is biased inward to preserve atlas margins.
 return {headX:5*Math.sin(a-.5),headY:7*Math.cos(2*a-.45),
  torsoY:5*Math.cos(2*a),foreX:11*s,foreY:5*c,
  farForeX:-10*s,farForeY:-5*c,tailX:-12+12*Math.sin(a-1.05),tailY:9+9*Math.cos(a-1.05)};
}
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
const smooth=(n:number)=>{const v=clamp(n);return v*v*(3-2*v);};
const weight=(x:number,y:number,cx:number,cy:number,rx:number,ry:number)=>Math.exp(-(((x-cx)/rx)**2+((y-cy)/ry)**2));
/** Anatomical weights measured against the existing 192px painted SW cell.
 * Broad smooth envelopes avoid pinching the claws; feet and tail root stay planted. */
export function gaitRegionWeights(x:number,y:number){
 const feet=smooth((182-y)/20);
 return [
  weight(x,y,43,70,44,43)*smooth((108-y)/24),
  weight(x,y,88,113,49,41)*feet,
  weight(x,y,74,147,28,30)*smooth((y-111)/26)*feet,
  weight(x,y,32,141,28,30)*smooth((y-111)/23)*feet,
  smooth((x-98)/36)*smooth((116-y)/52)
 ] as const;
}
const regions=[
 {name:'head',x0:12,y0:39,x1:80,y1:100},
 {name:'nearFore',x0:56,y0:125,x1:91,y1:163},
 {name:'farFore',x0:17,y0:122,x1:49,y1:158},
 {name:'tail',x0:124,y0:12,x1:183,y1:78}
] as const;
export type GaitRegionName=typeof regions[number]['name'];
/** Pixel-level evidence that each region actually changes in the baked art. */
export function gaitPixelChanges(before:Uint8ClampedArray,after:Uint8ClampedArray,size:number):Record<GaitRegionName,number>{
 const changes={head:0,nearFore:0,farFore:0,tail:0};
 for(const r of regions)for(let y=r.y0;y<r.y1;y++)for(let x=r.x0;x<r.x1;x++){
  if(x>=size||y>=size)continue;
  const k=(y*size+x)*4,aa=before[k+3]??0,ab=after[k+3]??0;
  if(Math.abs(aa-ab)>32)changes[r.name]++;
  else if(aa>96&&ab>96&&Math.abs((before[k]??0)-(after[k]??0))+Math.abs((before[k+1]??0)-(after[k+1]??0))+Math.abs((before[k+2]??0)-(after[k+2]??0))>48)changes[r.name]++;
 }
 return changes;
}
/** Bake once per texture manager. Premultiplied bilinear samples preserve alpha. */
export function bakeRaptorGait(scene:Phaser.Scene):boolean{
 if(scene.textures.exists(RAPTOR_GAIT.key))return scene.textures.get(RAPTOR_GAIT.key).has(String(RAPTOR_GAIT.frames-1));
 if(!hasRaptorArt(scene))return false;
 const size=RAPTOR_ATLAS.frameSize,pixels=size*size;
 const source=scene.textures.get(RAPTOR_ATLAS.key).getSourceImage();
 const cell=document.createElement('canvas');cell.width=size;cell.height=size;
 const sheet=document.createElement('canvas');sheet.width=size*RAPTOR_GAIT.columns;sheet.height=size*4;
 const c=cell.getContext('2d',{willReadFrequently:true}),out=sheet.getContext('2d');
 if(!c||!out)return false;
 const originals:Uint8ClampedArray[]=[];
 for(let i=0;i<8;i++){
  const n=i+4;c.clearRect(0,0,size,size);
  c.drawImage(source as CanvasImageSource,n%4*size,Math.floor(n/4)*size,size,size,0,0,size,size);
  originals.push(c.getImageData(0,0,size,size).data);
 }
 const weights=new Float32Array(pixels*5);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  weights.set(gaitRegionWeights(x,y),(y*size+x)*5);
 }
 const changes={head:0,nearFore:0,farFore:0,tail:0};
 const result=out.createImageData(size,size);
 for(let f=0;f<RAPTOR_GAIT.frames;f++){
  const input=originals[Math.floor(f/4)]!,a=gaitOffsets(f/RAPTOR_GAIT.frames);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const k=(y*size+x)*4;
   const wk=(y*size+x)*5;
   const h=weights[wk]!,b=weights[wk+1]!,near=weights[wk+2]!,far=weights[wk+3]!,tail=weights[wk+4]!;
   const u=x-(h*a.headX+near*a.foreX+far*a.farForeX+tail*a.tailX);
   const v=y-(h*a.headY+b*a.torsoY+near*a.foreY+far*a.farForeY+tail*a.tailY);
   const ux=Math.floor(u),vy=Math.floor(v),fx=u-ux,fy=v-vy;
   let alpha=0,red=0,green=0,blue=0;
   for(let j=0;j<2;j++)for(let i=0;i<2;i++){
    const xx=ux+i,yy=vy+j;
    if(xx<0||yy<0||xx>=size||yy>=size)continue;
    const src=(yy*size+xx)*4,w=(i?fx:1-fx)*(j?fy:1-fy)*input[src+3]!;
    alpha+=w;red+=input[src]!*w;green+=input[src+1]!*w;blue+=input[src+2]!*w;
   }
   result.data[k]=alpha>0?red/alpha:0;result.data[k+1]=alpha>0?green/alpha:0;
   result.data[k+2]=alpha>0?blue/alpha:0;result.data[k+3]=alpha;
  }
  out.putImageData(result,f%RAPTOR_GAIT.columns*size,Math.floor(f/RAPTOR_GAIT.columns)*size);
  const diff=gaitPixelChanges(input,result.data,size);
  for(const key of Object.keys(changes) as GaitRegionName[])changes[key]=Math.max(changes[key],diff[key]);
 }
 // Phaser 3.90 addSpriteSheet accepts an image or Texture, not a canvas.
 // Use the same supported CanvasTexture creation API as EVE, register each
 // cell as a named frame, then upload the shared atlas once.
 const texture=scene.textures.createCanvas(RAPTOR_GAIT.key,sheet.width,sheet.height);
 if(!texture)return false;
 texture.getContext().drawImage(sheet,0,0);
 for(let f=0;f<RAPTOR_GAIT.frames;f++){
  const frame=texture.add(String(f),0,f%RAPTOR_GAIT.columns*size,Math.floor(f/RAPTOR_GAIT.columns)*size,size,size);
  if(!frame){scene.textures.remove(RAPTOR_GAIT.key);return false;}
 }
 texture.refresh();
 scene.game.canvas.dataset.raptorGaitMotion=JSON.stringify(changes);
 return Array.from({length:RAPTOR_GAIT.frames},(_,i)=>String(i)).every(name=>texture.has(name));
}
