import type Phaser from 'phaser';
import type {WorldPoint,WorldBounds} from '../config/dimensions';
import {EVE_DEFAULT_SKIN,initialEvePose,stepEve,type EvePose} from '../systems/eve';
import {advanceEveAnimation,initialEveAnimation,eveBodyLift,type EveInput,type EveAnimation} from '../eve/animation';
import {initialEveInteraction,tapEve,tickEveInteraction,eveEmotion,eveBodyHitArea,eveFeedbackGlyph} from '../eve/interaction';
import {EVE_WHITE} from '../eve/skin';
import {EveRenderer} from '../eve/renderer';
import {initialEveRenderCadence,stepEveRenderCadence} from '../eve/renderCadence';
/** Render-only companion. Canvas texture is owned by this scene and removed on shutdown. */
export class EveCompanion{
 private pose:EvePose;
 private animation:EveAnimation=initialEveAnimation();
 private readonly renderer=new EveRenderer();
 private readonly texture:Phaser.Textures.CanvasTexture;
 private readonly art:Phaser.GameObjects.Image;
 private readonly canvas:HTMLCanvasElement;
 private cadence=initialEveRenderCadence();
 private lastDrawTick=performance.now();
 private drawCount=0;
 private lastPlayer:WorldPoint;
 private lastFacing:WorldPoint;
 private turnLeft=0;
 private idleSeconds=0;
 private interaction=initialEveInteraction();
 private renderedLift=0;
 private tapCount=0;
 private readonly feedback:Phaser.GameObjects.Text;
 private danger:'alert'|'attack'|undefined;
 private tapPending=false;
 tap(){
  this.interaction=tapEve(this.interaction);this.idleSeconds=0;this.tapPending=true;
  this.canvas.dataset.eveTapCount=String(++this.tapCount);
  this.renderFeedback();
 }
 publishHitArea(origin:WorldPoint){
  this.canvas.dataset.eveHitArea=eveBodyHitArea(this.art,origin,this.renderedLift);
 }
 constructor(scene:Phaser.Scene,player:WorldPoint,facing:WorldPoint,private readonly bounds?:WorldBounds){
  this.canvas=scene.game.canvas;this.lastPlayer=player;this.lastFacing=facing;this.pose=initialEvePose(player,facing,bounds);
  const key='eve-layered-render-'+scene.sys.settings.key;
  if(scene.textures.exists(key))scene.textures.remove(key);
  const texture=scene.textures.createCanvas(key,EVE_WHITE.resolution,EVE_WHITE.resolution);
  if(!texture)throw Error('Cannot create EVE render texture');
  this.texture=texture;
  this.art=scene.add.image(0,0,key).setOrigin(.5,EVE_WHITE.groundAnchor).setDisplaySize(EVE_WHITE.worldSize,EVE_WHITE.worldSize).setDepth(8);
  this.feedback=scene.add.text(0,0,'',{fontSize:'16px',fontFamily:'sans-serif',resolution:2,color:'#a8ffff',stroke:'#102630',strokeThickness:2}).setOrigin(.5,1).setDepth(9).setVisible(false);
  this.canvas.dataset.eveTapCount='0';this.canvas.dataset.eveFeedback='';this.canvas.dataset.eveSkin=EVE_DEFAULT_SKIN;this.canvas.dataset.eveArt='layered';
  this.place(player,0);
  this.draw();
  scene.events.once('shutdown',()=>{this.feedback.destroy();delete this.canvas.dataset.eveFeedback;this.art.destroy();if(scene.textures.exists(key))scene.textures.remove(key);});
 }
 update(player:WorldPoint,facing:WorldPoint,delta:number,boost=false,danger?:'alert'|'attack'){
  this.danger=danger;
  const dx=player.x-this.lastPlayer.x,dy=player.y-this.lastPlayer.y;
  const speed=Math.min(1,Math.hypot(dx,dy)/Math.max(1,delta)*7);
  this.lastPlayer=player;this.pose=stepEve(this.pose,player,facing,delta,this.bounds);
  this.idleSeconds=speed>.03||danger?0:this.idleSeconds+Math.min(100,Math.max(0,delta))/1000;
  if(Math.hypot(facing.x-this.lastFacing.x,facing.y-this.lastFacing.y)>.35)this.turnLeft=300;
  this.lastFacing=facing;
  this.turnLeft=Math.max(0,this.turnLeft-Math.max(0,Math.min(delta,100)));
  const direction=Math.abs(dx)>.02?Math.sign(dx):facing.x;
  this.interaction=tickEveInteraction(this.interaction,delta);
  const emotion=eveEmotion(this.interaction,danger);
  const input:EveInput={motion:boost?'boost':this.turnLeft>0?'turn':speed>.03?'move':this.idleSeconds>18?'sleep':'idle',...emotion,direction,speed,danger};
  this.animation=advanceEveAnimation(this.animation,input,delta);
  this.place(player,0);this.tickDraw(this.tapPending);this.tapPending=false;this.renderFeedback();
 }
 scan(player:WorldPoint,facing:WorldPoint,progress:number,delta:number){
  this.animation=advanceEveAnimation(this.animation,{motion:'idle',functionState:progress<1?'scan':'none',direction:facing.x,speed:0,scanProgress:progress},delta);
  this.place(player,progress);this.tickDraw(progress===1);
 }
 private place(player:WorldPoint,progress:number){
  const mix=progress>0&&progress<1?Math.max(0,Math.min(1,progress/.18,(1-progress)/.14)):0;
  const p=this.pose.position,x=p.x+(player.x-p.x)*mix,y=p.y+(player.y-24-p.y)*mix;
  const distance=Math.hypot(x-player.x,y-player.y);
  this.art.setPosition(x,y+3).setAlpha(distance<19?.62:1);
 }
 private renderFeedback(){
  const glyph=eveFeedbackGlyph(this.interaction,this.danger);
  if(this.feedback.text!==glyph)this.feedback.setText(glyph);
  this.feedback.setVisible(!!glyph);
  this.canvas.dataset.eveFeedback=glyph;
  if(!glyph)return;
  this.feedback.setPosition(this.art.x,this.art.y+(this.renderedLift-213+58)*EVE_WHITE.worldSize/256-3)
   .setColor(this.danger?(this.danger==='alert'?'#ffe451':'#ff6b9e'):'#a8ffff')
   .setAlpha(Math.min(1,this.interaction.remaining/450));
 }
 private tickDraw(force=false){
  const now=performance.now();
  const next=stepEveRenderCadence(this.cadence,now-this.lastDrawTick,force);
  this.lastDrawTick=now;this.cadence=next.state;
  if(next.draw)this.draw();
 }
 private draw(){
  this.renderer.draw(this.texture.getContext(),this.animation);
  this.renderedLift=eveBodyLift(this.animation);
  this.texture.refresh();
  this.canvas.dataset.eveDrawCount=String(++this.drawCount);
  this.canvas.dataset.eveFrameAverage=String(Math.round(this.cadence.frameAverage));
  this.canvas.dataset.eveExpression=this.animation.expression;
  this.canvas.dataset.eveMotion=this.animation.motion;
  this.canvas.dataset.eveFunction=this.animation.functionState;
 }
}
