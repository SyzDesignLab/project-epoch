import type Phaser from 'phaser';
import { terrainAssets } from '../../data/assets';
import { WORLD_WIDTH, WORLD_HEIGHT } from '../config/dimensions';
import { RENDER_SCALE } from '../config/renderResolution';
import { terrainLayout } from '../maps/terrainLayout';

/** Compose the ground once per expedition; no per-frame canvas work. */
export function renderCretaceousTerrain(scene:Phaser.Scene,seed:number):boolean{
 if(terrainAssets.some(asset=>!scene.textures.exists(asset.key)))return false;
 const key='terrain.composite';
 if(scene.textures.exists(key))scene.textures.remove(key);
 const width=WORLD_WIDTH*RENDER_SCALE,height=WORLD_HEIGHT*RENDER_SCALE;
 const texture=scene.textures.createCanvas(key,width,height);
 if(!texture)return false;
 const ctx=texture.getContext();
 const scratch=document.createElement('canvas');
 scratch.width=width;scratch.height=height;
 const layer=scratch.getContext('2d');
 if(!layer){scene.textures.remove(key);return false;}
 function fillPattern(context:CanvasRenderingContext2D,name:string){
  const image=scene.textures.get('terrain.'+name).getSourceImage() as CanvasImageSource;
  const pattern=context.createPattern(image,'repeat');
  if(!pattern)throw new Error('Terrain texture unavailable: '+name);
  context.fillStyle=pattern;
  context.fillRect(0,0,width,height);
 }
 try{
  fillPattern(ctx,'fern-ground');
  const {patches,road}=terrainLayout(seed);
  for(const patch of patches){
   layer.clearRect(0,0,width,height);
   fillPattern(layer,patch.kind==='moss'?'moss-ground':'needle-litter');
   layer.save();layer.globalCompositeOperation='destination-in';
   layer.scale(RENDER_SCALE,RENDER_SCALE);
   layer.translate(patch.x,patch.y);layer.scale(patch.radiusX,patch.radiusY);
   const gradient=layer.createRadialGradient(0,0,.35,0,0,1);
   gradient.addColorStop(0,'rgba(0,0,0,0.96)');gradient.addColorStop(1,'rgba(0,0,0,0)');
   layer.fillStyle=gradient;
   // Cover the entire scratch canvas so the mask clears pixels outside the patch.
   layer.fillRect(-2*WORLD_WIDTH/patch.radiusX,-2*WORLD_HEIGHT/patch.radiusY,4*WORLD_WIDTH/patch.radiusX,4*WORLD_HEIGHT/patch.radiusY);
   layer.restore();ctx.drawImage(scratch,0,0);
  }
  layer.clearRect(0,0,width,height);fillPattern(layer,'dirt-ground');
  layer.save();layer.globalCompositeOperation='destination-in';
  layer.scale(RENDER_SCALE,RENDER_SCALE);
  layer.beginPath();
  road.forEach((p,i)=>{if(i===0)layer.moveTo(p.x,p.y-p.halfWidth);else layer.lineTo(p.x,p.y-p.halfWidth);});
  [...road].reverse().forEach(p=>layer.lineTo(p.x,p.y+p.halfWidth));
  layer.closePath();
  layer.fillStyle='#000';
  layer.filter='blur(5px)';
  layer.fill();
  layer.restore();ctx.drawImage(scratch,0,0);
  texture.refresh();
  scene.add.image(0,0,key).setOrigin(0,0).setDisplaySize(WORLD_WIDTH,WORLD_HEIGHT).setDepth(-10);
  scene.events.once('shutdown',()=>{if(scene.textures.exists(key))scene.textures.remove(key);});
  return true;
 }catch{
  scene.textures.remove(key);return false;
 }
}
