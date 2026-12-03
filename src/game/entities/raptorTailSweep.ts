import type Phaser from 'phaser';
import {RAPTOR_STRIKES} from '../systems/raptorCombat';
import {COMBAT_PACKED_CELL,type CombatComponent} from './raptorCombatLayout';
export const TAIL_SWEEP_KEY='raptor.tail.articulated.v1';
export const TAIL_SWEEP_CELL=384;
export const TAIL_SWEEP_ANGLES=[0,-8,-18,-26,-14,10,65,78,55,30,12,0] as const;
const BODY_ANGLES=[0,-1,-2,-4,-3,-1,4,5,3,2,1,0] as const;
export function tailSweepFrame(windup:number,recovery:number):number{
 if(windup>0)return Math.min(5,Math.max(0,Math.floor((1-windup/RAPTOR_STRIKES.tail.windup)*6)));
 return 6+Math.min(5,Math.max(0,Math.floor((1-recovery/RAPTOR_STRIKES.tail.recovery)*6)));
}
export function tailRoot(part:CombatComponent,size=COMBAT_PACKED_CELL){
 return {x:Math.floor(size/2)+.07*(part.right-part.left+1),y:Math.floor(size*248/256)-1-.47*(part.bottom-part.top+1)};
}
/** Split a painted tail at its root, not the entire sprite. Keep the join
 * overlapping behind the body; original colors and silhouette are not redrawn. */
export function tailMask(x:number,y:number,root:{x:number;y:number}):number{
 const signed=x-root.x+.15*(root.y-y);
 const side=Math.max(0,Math.min(1,(signed+8)/16));
 const upper=Math.max(0,Math.min(1,(root.y+14-y)/12));
 return side*upper;
}
export function bakeTailSweep(scene:Phaser.Scene,pixels:Uint8ClampedArray,part:CombatComponent):boolean{
 if(scene.textures.exists(TAIL_SWEEP_KEY))return scene.textures.get(TAIL_SWEEP_KEY).has('11');
 const size=COMBAT_PACKED_CELL,root=tailRoot(part,size);
 const layer=()=>{const canvas=document.createElement('canvas');canvas.width=size;canvas.height=size;return canvas;};
 const body=layer(),tail=layer(),bodyCtx=body.getContext('2d'),tailCtx=tail.getContext('2d');
 if(!bodyCtx||!tailCtx)return false;
 const b=bodyCtx.createImageData(size,size),t=tailCtx.createImageData(size,size);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const k=(y*size+x)*4,alpha=pixels[k+3]!;
  if(!alpha)continue;
  const w=tailMask(x,y,root);
  b.data.set(pixels.subarray(k,k+4),k);t.data.set(pixels.subarray(k,k+4),k);
  // A small overlap at the root keeps it attached throughout the arc.
  b.data[k+3]=alpha*Math.min(1,2*(1-w));t.data[k+3]=alpha*Math.min(1,2*w);
 }
 bodyCtx.putImageData(b,0,0);tailCtx.putImageData(t,0,0);
 const cell=TAIL_SWEEP_CELL,texture=scene.textures.createCanvas(TAIL_SWEEP_KEY,cell*4,cell*3);
 if(!texture)return false;
 const ctx=texture.getContext(),frame=layer(),paint=frame.getContext('2d');
 if(!paint){scene.textures.remove(TAIL_SWEEP_KEY);return false;}
 const foot={x:size/2,y:size*248/256};
 const hashes=new Set<number>();
 for(let i=0;i<TAIL_SWEEP_ANGLES.length;i++){
  paint.clearRect(0,0,size,size);
  paint.save();paint.translate(foot.x,foot.y);paint.rotate(BODY_ANGLES[i]!*Math.PI/180);paint.translate(-foot.x,-foot.y);
  paint.save();paint.translate(root.x,root.y);paint.rotate(TAIL_SWEEP_ANGLES[i]!*Math.PI/180);paint.translate(-root.x,-root.y);paint.drawImage(tail,0,0);paint.restore();
  paint.drawImage(body,0,0);paint.restore();
  const ox=i%4*cell,oy=Math.floor(i/4)*cell;
  ctx.drawImage(frame,0,0,size,size,ox,oy,cell,cell);
  const image=ctx.getImageData(ox,oy,cell,cell).data;
  let hash=2166136261,opaque=0;
  for(let k=0;k<image.length;k+=4){if(image[k+3]!>32)opaque++;hash=Math.imul(hash^image[k+3]!,16777619)>>>0;}
  if(opaque<100||!texture.add(String(i),0,ox,oy,cell,cell)){scene.textures.remove(TAIL_SWEEP_KEY);return false;}
  hashes.add(hash);
 }
 if(hashes.size<8){scene.textures.remove(TAIL_SWEEP_KEY);return false;}
 texture.refresh();scene.game.canvas.dataset.raptorTailSweep=String(hashes.size);
 return true;
}
