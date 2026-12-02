import type Phaser from 'phaser';
import {terrainAssets} from '../../data/assets';
import type {WorldBounds,WorldPoint} from '../config/dimensions';
import {expeditionTerrainLayout,terrainBlendAlpha} from '../maps/terrainLayout';
import {allTerrainChunks,visibleTerrainChunks,CHUNK_SIZE} from '../maps/terrainChunks';

/** Bake every tile before gameplay. Camera motion only changes visibility, never creates textures. */
export function createCircularTerrain(scene:Phaser.Scene,seed:number,bounds:WorldBounds,onProgress?:(done:number,total:number)=>void){
 const circle=bounds.circle!;
 const patches=expeditionTerrainLayout(seed,bounds.width,bounds.height).patches;
 const scale=navigator.maxTouchPoints>0||window.matchMedia('(pointer: coarse)').matches?1:1.5;
 const active=new Map<string,Phaser.GameObjects.Image>();
 const queue=allTerrainChunks(bounds);
 const total=queue.length;
 const scratch=document.createElement('canvas');scratch.width=Math.ceil(CHUNK_SIZE*scale);scratch.height=scratch.width;
 const layer=scratch.getContext('2d');
 const mask=document.createElement('canvas');mask.width=CHUNK_SIZE;mask.height=CHUNK_SIZE;
 const maskContext=mask.getContext('2d');
 const available=terrainAssets.every(a=>scene.textures.exists(a.key));
 const border=scene.add.graphics().setDepth(3);
 border.lineStyle(12,0x48d8e9,.17).strokeCircle(circle.center.x,circle.center.y,circle.radius);
 border.lineStyle(3,0x7aeaff,.8).strokeCircle(circle.center.x,circle.center.y,circle.radius);
 const canvas=scene.game.canvas;
 let lastSignature='',done=0;
 canvas.dataset.terrainTotal=String(total);
 canvas.dataset.terrainScale=String(scale);
 scene.events.once('shutdown',()=>{for(const [key,image] of active){image.destroy();if(scene.textures.exists(key))scene.textures.remove(key);}active.clear();});
 function pattern(target:CanvasRenderingContext2D,name:string,x:number,y:number,w:number,h:number){
  target.save();
  const image=available?scene.textures.get('terrain.'+name).getSourceImage() as CanvasImageSource:undefined;
  const fill=image&&target.createPattern(image,'repeat');
  if(fill){fill.setTransform(new DOMMatrix([scale/2,0,0,scale/2,-x*scale,-y*scale]));target.fillStyle=fill;}
  else target.fillStyle='#385b40';
  target.fillRect(0,0,w,h);target.restore();
 }
 function bake(){
  const c=queue.shift();if(!c)return;
  const width=Math.ceil(c.width*scale),height=Math.ceil(c.height*scale);
  const tex=scene.textures.createCanvas(c.key,width,height);
  if(!tex)throw new Error('地形貼圖建立失敗');
  const ctx=tex.getContext();
  ctx.save();ctx.beginPath();ctx.arc((circle.center.x-c.x)*scale,(circle.center.y-c.y)*scale,circle.radius*scale,0,Math.PI*2);ctx.clip();
  pattern(ctx,'fern-ground',c.x,c.y,width,height);
  if(layer&&maskContext&&available)for(const p of patches){
   const margin=55;
   if(p.x+p.radiusX*1.2+margin<c.x||p.x-p.radiusX*1.2-margin>c.x+c.width||p.y+p.radiusY*1.2+margin<c.y||p.y-p.radiusY*1.2-margin>c.y+c.height)continue;
   const left=Math.max(0,Math.floor(p.x-p.radiusX*1.2-margin-c.x)),top=Math.max(0,Math.floor(p.y-p.radiusY*1.2-margin-c.y));
   const right=Math.min(c.width,Math.ceil(p.x+p.radiusX*1.2+margin-c.x)),bottom=Math.min(c.height,Math.ceil(p.y+p.radiusY*1.2+margin-c.y));
   if(right<=left||bottom<=top)continue;
   const data=maskContext.createImageData(right-left,bottom-top);
   for(let y=top;y<bottom;y++)for(let x=left;x<right;x++)data.data[((y-top)*(right-left)+x-left)*4+3]=Math.round(255*terrainBlendAlpha(p,c.x+x+.5,c.y+y+.5));
   maskContext.clearRect(0,0,mask.width,mask.height);maskContext.putImageData(data,left,top);
   layer.clearRect(0,0,scratch.width,scratch.height);
   pattern(layer,p.kind==='moss'?'moss-ground':p.kind==='litter'?'needle-litter':'dirt-ground',c.x,c.y,width,height);
   layer.save();layer.globalCompositeOperation='destination-in';layer.drawImage(mask,0,0,c.width,c.height,0,0,width,height);layer.restore();
   ctx.drawImage(scratch,0,0,width,height,0,0,width,height);
  }
  ctx.restore();tex.refresh();
  active.set(c.key,scene.add.image(c.x,c.y,c.key).setOrigin(0,0).setDisplaySize(c.width,c.height).setDepth(-10).setVisible(false));
  done++;canvas.dataset.terrainBaked=String(done);canvas.dataset.terrainCached=String(active.size);onProgress?.(done,total);
 }
 function update(origin:WorldPoint){
  if(queue.length){bake();if(queue.length)return;}
  const keys=visibleTerrainChunks(origin,bounds).map(c=>c.key),signature=keys.join('|');
  if(signature===lastSignature)return;
  lastSignature=signature;
  const wanted=new Set(keys);let visible=0;
  for(const [key,image] of active){const show=wanted.has(key);image.setVisible(show);if(show)visible++;}
  canvas.dataset.terrainChunks=String(visible);
 }
 onProgress?.(0,total);
 return {available,update,complete:()=>queue.length===0};
}
