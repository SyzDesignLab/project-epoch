import type Phaser from 'phaser';
import {terrainAssets} from '../../data/assets';
import type {WorldBounds,WorldPoint} from '../config/dimensions';
import {RENDER_SCALE} from '../config/renderResolution';
import {expeditionTerrainLayout,patchOutline} from '../maps/terrainLayout';
import {visibleTerrainChunks} from '../maps/terrainChunks';

/** Create only camera-near textures and release those outside the working set. */
export function createCircularTerrain(scene:Phaser.Scene,seed:number,bounds:WorldBounds){
 const circle=bounds.circle!;
 const patches=expeditionTerrainLayout(seed,bounds.width,bounds.height).patches;
 const active=new Map<string,Phaser.GameObjects.Image>();
 const scratch=document.createElement('canvas');scratch.width=(480+48)*RENDER_SCALE;scratch.height=scratch.width;
 const layer=scratch.getContext('2d');
 let pending=0,lastSignature='';
 const available=terrainAssets.every(a=>scene.textures.exists(a.key));
 const border=scene.add.graphics().setDepth(3);
 border.lineStyle(12,0x48d8e9,.17).strokeCircle(circle.center.x,circle.center.y,circle.radius);
 border.lineStyle(3,0x7aeaff,.8).strokeCircle(circle.center.x,circle.center.y,circle.radius);
 const release=(key:string)=>{active.get(key)?.destroy();active.delete(key);if(scene.textures.exists(key))scene.textures.remove(key);};
 scene.events.once('shutdown',()=>{for(const key of [...active.keys()])release(key);});
 function update(origin:WorldPoint){
  const chunks=visibleTerrainChunks(origin,bounds);
  const signature=chunks.map(c=>c.key).join('|');
  if(signature===lastSignature&&pending===0)return;
  lastSignature=signature;
  const wanted=new Set(chunks.map(c=>c.key));
  for(const [key,image] of active)image.setVisible(wanted.has(key));
  const missing=chunks.filter(c=>!active.has(c.key)).sort((a,b)=>Math.hypot(a.x+240-origin.x-400,a.y+240-origin.y-225)-Math.hypot(b.x+240-origin.x-400,b.y+240-origin.y-225));
  pending=missing.length;
  for(const c of missing.slice(0,1)){
   if(active.has(c.key))continue;
   const scale=RENDER_SCALE,pad=24;
   const width=c.width*scale,height=c.height*scale;
   const tex=scene.textures.createCanvas(c.key,width,height);
   if(!tex)continue;
   const ctx=tex.getContext();

   function pattern(target:CanvasRenderingContext2D,name:string,x:number,y:number,w:number,h:number){
    target.save();target.translate(-x*scale,-y*scale);
    const image=available?scene.textures.get('terrain.'+name).getSourceImage() as CanvasImageSource:undefined;
    target.fillStyle=(image&&target.createPattern(image,'repeat'))||'#385b40';
    target.fillRect(x*scale,y*scale,w,h);target.restore();
   }
   ctx.save();ctx.beginPath();ctx.arc((circle.center.x-c.x)*scale,(circle.center.y-c.y)*scale,circle.radius*scale,0,Math.PI*2);ctx.clip();
   pattern(ctx,'fern-ground',c.x,c.y,width,height);
   if(layer&&available)for(const p of patches){
    if(p.x+p.radiusX*1.2+pad<c.x||p.x-p.radiusX*1.2-pad>c.x+c.width||p.y+p.radiusY*1.2+pad<c.y||p.y-p.radiusY*1.2-pad>c.y+c.height)continue;
    const ox=c.x-pad,oy=c.y-pad;
    layer.clearRect(0,0,scratch.width,scratch.height);
    pattern(layer,p.kind==='moss'?'moss-ground':p.kind==='litter'?'needle-litter':'dirt-ground',ox,oy,scratch.width,scratch.height);
    layer.save();layer.globalCompositeOperation='destination-in';
    layer.setTransform(scale,0,0,scale,-ox*scale,-oy*scale);
    layer.beginPath();patchOutline(p).forEach((v,i)=>i===0?layer.moveTo(v.x,v.y):layer.lineTo(v.x,v.y));layer.closePath();
    layer.filter=p.kind==='dirt'?'blur(7px)':'blur(15px)';layer.fillStyle='#000';layer.fill();layer.restore();
    ctx.drawImage(scratch,-pad*scale,-pad*scale);
   }
   ctx.restore();tex.refresh();
   active.set(c.key,scene.add.image(c.x,c.y,c.key).setOrigin(0,0).setDisplaySize(c.width,c.height).setDepth(-10));pending--;
  }
  for(const key of [...active.keys()]){if(active.size<=12)break;if(!wanted.has(key))release(key);}
  scene.game.canvas.dataset.terrainChunks=String([...active.keys()].filter(key=>wanted.has(key)).length);
  scene.game.canvas.dataset.terrainCached=String(active.size);
 }
 return {available,update,complete:()=>pending===0};
}
