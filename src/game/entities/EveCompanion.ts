import type Phaser from 'phaser';
import type {WorldPoint,WorldBounds} from '../config/dimensions';
import {eveWhiteAsset,assetUrl} from '../../data/assets';
import {EVE_DEFAULT_SKIN,initialEvePose,stepEve,eveScanPhase,type EvePose} from '../systems/eve';
export function preloadEve(scene:Phaser.Scene){
 if(!scene.textures.exists(eveWhiteAsset.key))scene.load.image(eveWhiteAsset.key,assetUrl(eveWhiteAsset));
}
/** Render-only companion: no physics body, inventory, damage, or AI targeting. */
export class EveCompanion{
 private pose:EvePose;
 private readonly art:Phaser.GameObjects.Image|undefined;
 private readonly effects:Phaser.GameObjects.Graphics;
 private readonly fallback:Phaser.GameObjects.Graphics|undefined;
 private readonly shadow:Phaser.GameObjects.Ellipse;
 private readonly canvas:HTMLCanvasElement;
 constructor(scene:Phaser.Scene,player:WorldPoint,facing:WorldPoint,private readonly bounds?:WorldBounds){
  this.canvas=scene.game.canvas;
  this.pose=initialEvePose(player,facing,bounds);
  this.shadow=scene.add.ellipse(0,0,17,6,0x071d26,.35).setDepth(3);
  this.effects=scene.add.graphics().setDepth(7);
  if(scene.textures.exists(eveWhiteAsset.key)){
   this.art=scene.add.image(0,0,eveWhiteAsset.key).setDisplaySize(30,30*65/96).setDepth(8);
  }else{
   const g=scene.add.graphics().setDepth(8);
   g.fillStyle(0xe8e1d7);g.fillCircle(0,0,9);
   g.fillStyle(0x143541);g.fillCircle(0,0,6);
   g.fillStyle(0x78ffff);g.fillCircle(0,0,3);
   g.lineStyle(1.4,0x8de9ef);g.strokeEllipse(0,2,29,10);
   this.fallback=g;
  }
  this.canvas.dataset.eveSkin=EVE_DEFAULT_SKIN;
  this.canvas.dataset.eveArt=this.art?'reference':'fallback';
  this.render(player,facing,0);
 }
 update(player:WorldPoint,facing:WorldPoint,delta:number){
  this.pose=stepEve(this.pose,player,facing,delta,this.bounds);
  this.render(player,facing,0);
 }
 scan(player:WorldPoint,facing:WorldPoint,progress:number,delta:number){
  this.pose={...this.pose,seconds:this.pose.seconds+Math.max(0,Math.min(delta,100))/1000};
  this.render(player,facing,progress);
 }
 private render(player:WorldPoint,facing:WorldPoint,progress:number){
  const active=progress>0&&progress<1,phase=eveScanPhase(progress);
  const deploy=active?Math.min(1,progress/.18):0;
  const returnBlend=active?Math.max(0,(progress-.86)/.14):1;
  const scanX=player.x+facing.y*9,scanY=player.y-35;
  const pos=this.pose.position;
  const mix=active?deploy*(1-returnBlend):0;
  const x=pos.x+(scanX-pos.x)*mix,y=pos.y+(scanY-pos.y)*mix;
  const floatY=y-13+Math.sin(this.pose.seconds*3)*2;
  const alpha=Math.hypot(x-player.x,floatY-player.y)<19?.66:1;
  this.shadow.setPosition(x,y+3).setAlpha(.30*alpha);
  this.art?.setPosition(x,floatY).setRotation(active?0:Math.max(-.22,Math.min(.22,this.pose.tilt))).setAlpha(alpha);
  this.fallback?.setPosition(x,floatY).setAlpha(alpha);
  const g=this.effects;g.clear();
  if(active){
   const spread=phase==='complete'?1-returnBlend:deploy;
   g.lineStyle(1.25,0x79f7ff,.8*spread);g.strokeEllipse(x,floatY+3,30+20*spread,10+9*spread);
   g.lineStyle(1,0x7bdfe9,.55*spread);g.strokeEllipse(x,floatY+6,40+26*spread,14+10*spread);
   const wave=Math.max(0,Math.min(1,(progress-.18)/.68));
   if(wave>0&&wave<1){
    const radius=12+wave*420;
    g.fillStyle(0x45dfe7,.045*(1-wave));g.fillCircle(x,y,radius);
    g.lineStyle(2,0x70ffff,.85*(1-wave));g.strokeCircle(x,y,radius);
    g.lineStyle(1,0x8af6ff,.42*(1-wave));g.strokeCircle(x,y,Math.max(4,radius-13));
   }
   for(let i=0;i<8;i++){
    const a=this.pose.seconds*2+i*Math.PI/4,r=18+spread*10;
    g.fillStyle(0x8df9ff,.6*spread);g.fillRect(x+Math.cos(a)*r-1,floatY+Math.sin(a)*r*.45-1,2,2);
   }
  }else if(this.pose.moving>.12){
   const len=Math.hypot(facing.x,facing.y)||1;
   for(let i=1;i<=4;i++){
    g.fillStyle(0x6ceaff,(1-i/5)*this.pose.moving*.5);
    g.fillCircle(x-facing.x/len*(9+i*5),floatY-facing.y/len*(9+i*5),Math.max(.8,2-i*.3));
   }
  }
 }
}
