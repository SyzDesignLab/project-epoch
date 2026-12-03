import type Phaser from 'phaser';
import {RAPTOR_ATLAS,hasRaptorArt} from './raptorAtlas';
/** Preserve eight illustrated leg key poses. Additional poses use local anatomical
 * displacement, not whole-sprite rotation, scaling or sliding. */
export const RAPTOR_GAIT={key:'raptor.walk.sw.v2',frames:32,columns:8,stride:36} as const;
export function raptorGaitFrame(distance:number,chasing=false):number{
 const stride=chasing?48:RAPTOR_GAIT.stride;
 const n=Number.isFinite(distance)?Math.max(0,distance):0;
 return Math.min(RAPTOR_GAIT.frames-1,Math.floor(n%stride/stride*RAPTOR_GAIT.frames));
}
export function gaitOffsets(phase:number){
 const a=phase*Math.PI*2;
 return {headX:2.4*Math.sin(a-.5),headY:2.1*Math.cos(2*a-.45),
  torsoY:2.1*Math.cos(2*a),foreX:7.2*Math.sin(a+.8),foreY:3.8*Math.cos(a+.8),
  tailX:6.0*Math.sin(a-1.05),tailY:3.4*Math.cos(a-1.05)};
}
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
const weight=(x:number,y:number,cx:number,cy:number,rx:number,ry:number)=>Math.exp(-2*((x-cx)/rx)**2-2*((y-cy)/ry)**2);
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
 const weights=new Float32Array(pixels*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const k=(y*size+x)*4,grounded=clamp((177-y)/20);
  weights[k]=weight(x,y,44,66,43,48)*grounded;
  weights[k+1]=weight(x,y,85,111,43,43)*grounded;
  weights[k+2]=weight(x,y,56,138,31,28)*grounded;
  weights[k+3]=weight(x,y,151,46,45,68)*clamp((x-95)/30)*grounded;
 }
 const result=out.createImageData(size,size);
 for(let f=0;f<RAPTOR_GAIT.frames;f++){
  const input=originals[Math.floor(f/4)]!,a=gaitOffsets(f/RAPTOR_GAIT.frames);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const k=(y*size+x)*4;
   const h=weights[k]!,b=weights[k+1]!,arm=weights[k+2]!,tail=weights[k+3]!;
   const u=x-(h*a.headX+arm*a.foreX+tail*a.tailX);
   const v=y-(h*a.headY+b*a.torsoY+arm*a.foreY+tail*a.tailY);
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
 return Array.from({length:RAPTOR_GAIT.frames},(_,i)=>String(i)).every(name=>texture.has(name));
}
