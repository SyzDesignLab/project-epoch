import type Phaser from 'phaser';
import type {WorldPoint} from '../config/dimensions';
import {RAPTOR_STRIKES} from '../systems/raptorCombat';
import {COMBAT_PACKED_CELL,type CombatComponent} from './raptorCombatLayout';
export const TAIL_SWEEP_KEY='raptor.tail.directional.v2';
export const TAIL_SWEEP_CELL=320;
import {RAPTOR_SIZE_STANDARD} from './raptorSizeStandard';
export const TAIL_CANVAS_SIZE=RAPTOR_SIZE_STANDARD.tailCanvas;
export const TAIL_FOOT_Y=.62;
// Local right-facing tail directions. Left targets use the mirrored art.
export const TAIL_AIM_ANGLES=[-90,-45,0,45,90] as const;
export function tailAimRow(aim:WorldPoint):number{return Math.max(0,Math.min(4,Math.round(Math.atan2(aim.y,Math.abs(aim.x))*4/Math.PI)+2));}
export function tailAimMirror(aim:WorldPoint):boolean{return aim.x<0;}
export function directedTailFrame(aim:WorldPoint,windup:number,recovery:number):number{return tailAimRow(aim)*12+tailSweepFrame(windup,recovery);}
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
/** Intersect the locked direction ray with the feather tip's rotation circle.
 * root is relative to the actor's actual ground-plane center. */
export function tailImpactAngle(root:WorldPoint,reach:number,aim:WorldPoint):number{
 const dot=root.x*aim.x+root.y*aim.y;
 const cross=root.x*aim.y-root.y*aim.x;
 const distance=Math.max(0,dot+Math.sqrt(Math.max(0,reach*reach-cross*cross)));
 return Math.atan2(aim.y*distance-root.y,aim.x*distance-root.x);
}
export function bakeTailSweep(scene:Phaser.Scene,pixels:Uint8ClampedArray,part:CombatComponent,centerAboveFoot:number):boolean{
 if(scene.textures.exists(TAIL_SWEEP_KEY))return scene.textures.get(TAIL_SWEEP_KEY).has('59');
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
 // Find the actual feather tip in the original isolated layer, so the
 // impact direction is based on the artwork rather than a guessed rotation.
 let tip={x:root.x+1,y:root.y},furthest=0;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  if(t.data[(y*size+x)*4+3]!<96||tailMask(x,y,root)<.9)continue;
  const d=(x-root.x)**2+(y-root.y)**2;
  if(d>furthest){furthest=d;tip={x,y};}
 }
 if(furthest<100)return false;
 const native=Math.atan2(tip.y-root.y,tip.x-root.x);
 const cell=TAIL_SWEEP_CELL,texture=scene.textures.createCanvas(TAIL_SWEEP_KEY,cell*12,cell*5);
 if(!texture)return false;
 const ctx=texture.getContext(),frame=document.createElement('canvas');
 frame.width=TAIL_CANVAS_SIZE;frame.height=TAIL_CANVAS_SIZE;
 const paint=frame.getContext('2d');
 if(!paint){scene.textures.remove(TAIL_SWEEP_KEY);return false;}
 const foot={x:size/2,y:size*248/256};
 const px=TAIL_CANVAS_SIZE/2,py=TAIL_CANVAS_SIZE*TAIL_FOOT_Y;
 const hashes=new Set<number>(),rowCounts:number[]=[];
 // Target radius in source coordinates is derived from the tail's own
 // reach. Aim the feather tip from its root toward the projected target.
 const reach=Math.sqrt(furthest);
 for(let row=0;row<TAIL_AIM_ANGLES.length;row++){
  const target=TAIL_AIM_ANGLES[row]!*Math.PI/180;
  const rowHashes=new Set<number>();
  for(let i=0;i<TAIL_SWEEP_ANGLES.length;i++){
   const bodyAngle=BODY_ANGLES[i]!*Math.PI/180;
   const rx=root.x-foot.x,ry=root.y-foot.y;
   const rotatedRoot={x:rx*Math.cos(bodyAngle)-ry*Math.sin(bodyAngle),y:rx*Math.sin(bodyAngle)+ry*Math.cos(bodyAngle)+centerAboveFoot};
   const aim=tailImpactAngle(rotatedRoot,reach,{x:Math.cos(target),y:Math.sin(target)})-native-bodyAngle;
   // Shortest rotation to aim; impact (6) aligns the tail tip. Anticipation
   // winds opposite the swing, then follow-through and return.
   const shortest=Math.atan2(Math.sin(aim),Math.cos(aim));
   const weights=[0,.15,.38,.62,.78,.92,1,.92,.73,.46,.18,0] as const;
   const arcs=[0,-8,-18,-26,-20,-10,0,10,9,6,3,0] as const;
   const angle=shortest*weights[i]!+arcs[i]!*Math.PI/180;
   paint.clearRect(0,0,frame.width,frame.height);
   paint.save();paint.translate(px,py);paint.rotate(bodyAngle);paint.translate(-foot.x,-foot.y);
   paint.save();paint.translate(root.x,root.y);paint.rotate(angle);paint.translate(-root.x,-root.y);paint.drawImage(tail,0,0);paint.restore();
   paint.drawImage(body,0,0);paint.restore();
   const ox=i*cell,oy=row*cell;
   ctx.drawImage(frame,0,0,frame.width,frame.height,ox,oy,cell,cell);
   const image=ctx.getImageData(ox,oy,cell,cell).data;
   let hash=2166136261,opaque=0;
   for(let k=0;k<image.length;k+=4){if(image[k+3]!>32)opaque++;hash=Math.imul(hash^image[k+3]!,16777619)>>>0;}
   if(opaque<100||!texture.add(String(row*12+i),0,ox,oy,cell,cell)){scene.textures.remove(TAIL_SWEEP_KEY);return false;}
   rowHashes.add(hash);hashes.add(hash);
  }
  rowCounts.push(rowHashes.size);
 }
 if(rowCounts.some(n=>n<8)){scene.textures.remove(TAIL_SWEEP_KEY);return false;}
 texture.refresh();scene.game.canvas.dataset.raptorTailSweep=String(hashes.size);
 scene.game.canvas.dataset.raptorTailDirections=JSON.stringify(rowCounts);
 return true;
}
