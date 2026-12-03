import type Phaser from 'phaser';
import type {PrimitiveMap} from '../maps/primitiveMap';
import type {WorldPoint} from '../config/dimensions';
import {VIEW_WIDTH,VIEW_HEIGHT} from '../config/renderResolution';
import {vegetationLayout,plantPose,restingPose,type Plant,type PlantPose} from '../systems/vegetation';
import {worldFootDepth} from '../systems/worldDepth';
import {occlusionAlpha} from '../systems/occlusion';
/** Procedural placeholder foliage; independent from baked terrain and collision. */
export class VegetationLayer{
 private readonly plants:{plant:Plant;art:Phaser.GameObjects.Graphics;pose:PlantPose}[];
 private seconds=0;
 constructor(scene:Phaser.Scene,map:PrimitiveMap){
  this.plants=vegetationLayout(map).map(plant=>{
   const art=scene.add.graphics({x:plant.x,y:plant.y});
   const shrub=plant.kind==='shrub',count=shrub?9:plant.kind==='fern'?7:5;
   for(let i=0;i<count;i++){
    const a=(i/(count-1)-.5)*2.1,len=plant.size*(.78+.22*Math.cos(a)),x=Math.sin(a)*len,y=-Math.cos(a)*len;
    const w=shrub?9:plant.kind==='fern'?5:2.5;
    art.fillStyle(i%2?0x6d9b50:0x456e39,.95);
    art.lineStyle(1,0x304f31,.9);
    const points=[{x:0,y:0},{x:x*.48-w,y:y*.5},{x,y},{x:x*.55+w,y:y*.55}];
    art.fillPoints(points,true);art.strokePoints(points,true);
    art.lineStyle(1,0x9ab36b,.8);art.lineBetween(0,0,x*.88,y*.88);
    if(plant.kind==='fern')for(let j=1;j<=3;j++){
     const f=j/4;art.fillStyle(0x719c4d,.9);
     art.fillEllipse(x*f-4,y*f,9,4);art.fillEllipse(x*f+4,y*f-2,9,4);
    }
   }
   art.setDepth(worldFootDepth(plant.y)).setVisible(false);
   return {plant,art,pose:restingPose};
  });
  scene.game.canvas.dataset.vegetationCount=String(this.plants.length);
 }
 update(player:WorldPoint,previous:WorldPoint,camera:WorldPoint,delta:number){
  this.seconds+=Math.max(0,Math.min(delta,100))/1000;
  const movement={x:player.x-previous.x,y:player.y-previous.y};
  for(const entry of this.plants){
   const {plant,art}=entry;
   const visible=plant.x>=camera.x-70&&plant.x<=camera.x+VIEW_WIDTH+70&&plant.y>=camera.y-70&&plant.y<=camera.y+VIEW_HEIGHT+70;
   art.setVisible(visible);
   if(!visible){entry.pose=restingPose;continue;}
   entry.pose=plantPose(plant,entry.pose,player,movement,this.seconds,delta);
   art.setRotation(entry.pose.bend).setScale(1,entry.pose.squash);
   const foreground=plant.y>player.y;
   // Depth is fixed by the plant root, never by the player camera or another creature.
   const alpha=foreground&&plant.kind==='shrub'?occlusionAlpha(player,plant.y,{x:plant.x-plant.size,y:plant.y-plant.size,width:plant.size*2,height:plant.size}):1;
   art.setAlpha(art.alpha+(alpha-art.alpha)*Math.min(1,delta/95));
  }
 }
}
