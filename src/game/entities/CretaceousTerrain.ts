import type Phaser from 'phaser';
import { terrainAssets } from '../../data/assets';
import { WORLD_WIDTH, WORLD_HEIGHT } from '../config/dimensions';
import { RENDER_SCALE } from '../config/renderResolution';
import { terrainLayout, patchOutline } from '../maps/terrainLayout';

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
  const {patches}=terrainLayout(seed);
  for(const patch of patches){
   layer.clearRect(0,0,width,height);
   fillPattern(layer,patch.kind==='moss'?'moss-ground':patch.kind==='litter'?'needle-litter':'dirt-ground');
   layer.save();layer.globalCompositeOperation='destination-in';
   layer.scale(RENDER_SCALE,RENDER_SCALE);
   layer.beginPath();
   patchOutline(patch).forEach((point,i)=>{if(i===0)layer.moveTo(point.x,point.y);else layer.lineTo(point.x,point.y);});
   layer.closePath();
   layer.fillStyle='#000';
   // Keep an irregular illustrated edge, with a narrow feather instead of wide blur.
   layer.filter=patch.kind==='dirt'?'blur(7px)':'blur(15px)';
   layer.fill();layer.restore();
   ctx.drawImage(scratch,0,0);
  }
  texture.refresh();
  scene.add.image(0,0,key).setOrigin(0,0).setDisplaySize(WORLD_WIDTH,WORLD_HEIGHT).setDepth(-10);
  scene.events.once('shutdown',()=>{if(scene.textures.exists(key))scene.textures.remove(key);});
  return true;
 }catch{
  scene.textures.remove(key);return false;
 }
}
