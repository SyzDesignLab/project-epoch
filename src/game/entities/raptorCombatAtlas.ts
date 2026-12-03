import type Phaser from 'phaser';
import {assetUrl} from '../../data/assets';
import {primitiveEnemy} from '../../data/enemies';
import {enemyPreparing,type EnemyState} from '../systems/enemyAI';
import {RAPTOR_STRIKES,RAPTOR_HURT_MS} from '../systems/raptorCombat';
import {RAPTOR_ALERT_ATLAS,raptorAlertCellSize} from './raptorAlertAtlas';
import type {CreatureVisualState} from './creatureMotion';
import {lowerBodyMetric,matchedCombatWorldSize} from './raptorBodyScale';
import {bakeTailSweep,TAIL_SWEEP_KEY,TAIL_CANVAS_SIZE} from './raptorTailSweep';
import {COMBAT_LANDSCAPE_WIDTH,COMBAT_LANDSCAPE_HEIGHT,COMBAT_PACKED_CELL,LANDSCAPE_COMBAT_ORDER,combatComponents,packCombatComponent} from './raptorCombatLayout';

export const RAPTOR_COMBAT_ATLAS={key:'raptor.combat.sw.png.v1',path:'assets/sprites/creatures/raptor/combat-sw.png',frames:16,worldSize:RAPTOR_ALERT_ATLAS.worldSize,footX:.5,footY:248/256,stepDistance:48} as const;
const SOURCE_KEY='raptor.combat.source.png.v2';
const measuredSizes=new WeakMap<Phaser.Textures.TextureManager,number>();
export function combatWorldSize(textureKey:string,packedWorld=RAPTOR_COMBAT_ATLAS.worldSize):number{
 return textureKey===TAIL_SWEEP_KEY?packedWorld*TAIL_CANVAS_SIZE/COMBAT_PACKED_CELL:packedWorld;
}
export function calibratedCombatSize(scene:Phaser.Scene):number{return measuredSizes.get(scene.textures)??RAPTOR_COMBAT_ATLAS.worldSize;}
function measureAlert(scene:Phaser.Scene){
 if(!scene.textures.exists(RAPTOR_ALERT_ATLAS.key))return undefined;
 const source=scene.textures.get(RAPTOR_ALERT_ATLAS.key).getSourceImage(),cell=raptorAlertCellSize(source.width,source.height);
 if(!cell)return undefined;
 const canvas=document.createElement('canvas');canvas.width=cell;canvas.height=cell;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)return undefined;
 const values:number[]=[];
 for(let i=8;i<12;i++){
  ctx.clearRect(0,0,cell,cell);ctx.drawImage(source as CanvasImageSource,i%4*cell,Math.floor(i/4)*cell,cell,cell,0,0,cell,cell);
  values.push(lowerBodyMetric(ctx.getImageData(0,0,cell,cell).data,cell,cell));
 }
 return {cell,values};
}
function calibrate(scene:Phaser.Scene,metrics:number[],cell:number){
 const reference=measureAlert(scene);
 if(!reference)return false;
 const size=matchedCombatWorldSize(reference.values,reference.cell,RAPTOR_ALERT_ATLAS.worldSize,metrics,cell);
 if(size===undefined)return false;
 measuredSizes.set(scene.textures,size);
 scene.game.canvas.dataset.raptorCombatScale=String(size);
 return true;
}
export const RAPTOR_COMBAT_PACKED_KEY='raptor.combat.packed.png.v4';
export type RaptorCombatMotion='run'|'bite'|'tail'|'hurt';
export interface CombatPose {motion:RaptorCombatMotion;frame:number}
const clamp01=(n:number)=>Math.max(0,Math.min(1,Number.isFinite(n)?n:0));
export function preloadRaptorCombat(scene:Phaser.Scene){
 if(!scene.textures.exists(SOURCE_KEY)&&!hasRaptorCombat(scene))scene.load.image(SOURCE_KEY,assetUrl(RAPTOR_COMBAT_ATLAS));
}
export function combatTextureKey(scene:Phaser.Scene):string{
 return scene.textures.exists(RAPTOR_COMBAT_PACKED_KEY)?RAPTOR_COMBAT_PACKED_KEY:SOURCE_KEY;
}
export function prepareRaptorCombat(scene:Phaser.Scene):boolean{
 if(hasRaptorCombat(scene))return true;
 if(!scene.textures.exists(SOURCE_KEY))return false;
 const texture=scene.textures.get(SOURCE_KEY),source=texture.getSourceImage();
 const cell=raptorAlertCellSize(source.width,source.height);
 if(cell!==undefined){
  for(let i=0;i<16;i++)if(!texture.has(String(i)))texture.add(String(i),0,(i%4)*cell,Math.floor(i/4)*cell,cell,cell);
  const canvas=document.createElement('canvas');canvas.width=cell;canvas.height=cell;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)return false;
  const metrics:number[]=[];
  for(let i=0;i<4;i++){ctx.clearRect(0,0,cell,cell);ctx.drawImage(source as CanvasImageSource,i*cell,0,cell,cell,0,0,cell,cell);metrics.push(lowerBodyMetric(ctx.getImageData(0,0,cell,cell).data,cell,cell));}
  if(!calibrate(scene,metrics,cell))return false;
  scene.game.canvas.dataset.raptorCombatLayout='square-16';
  return hasRaptorCombat(scene);
 }
 if(source.width!==COMBAT_LANDSCAPE_WIDTH||source.height!==COMBAT_LANDSCAPE_HEIGHT)return false;
 const input=document.createElement('canvas');input.width=source.width;input.height=source.height;
 const ctx=input.getContext('2d',{willReadFrequently:true});if(!ctx)return false;
 ctx.drawImage(source as CanvasImageSource,0,0);
 const data=ctx.getImageData(0,0,input.width,input.height).data,components=combatComponents(data,input.width,input.height);
 if(!components)return false;
 const size=COMBAT_PACKED_CELL,packed=scene.textures.createCanvas(RAPTOR_COMBAT_PACKED_KEY,size*4,size*4);
 if(!packed)return false;
 const out=packed.getContext(),frame=out.createImageData(size,size),metrics:number[]=[];
 for(let i=0;i<16;i++){
  const part=components.parts[LANDSCAPE_COMBAT_ORDER[i]!]!;
  const pixels=packCombatComponent(data,input.width,input.height,components.labels,part);
  if(!pixels){scene.textures.remove(RAPTOR_COMBAT_PACKED_KEY);return false;}
  if(i<4)metrics.push(lowerBodyMetric(pixels,size,size));
  frame.data.set(pixels);out.putImageData(frame,i%4*size,Math.floor(i/4)*size);
  if(!packed.add(String(i),0,i%4*size,Math.floor(i/4)*size,size,size)){scene.textures.remove(RAPTOR_COMBAT_PACKED_KEY);return false;}
 }
 if(!calibrate(scene,metrics,size)){scene.textures.remove(RAPTOR_COMBAT_PACKED_KEY);return false;}
 packed.refresh();
 const tailPart=components.parts[12]!;
 const tailPixels=packCombatComponent(data,input.width,input.height,components.labels,tailPart);
 if(!tailPixels||!bakeTailSweep(scene,tailPixels,tailPart,primitiveEnemy.radius*.7*size/calibratedCombatSize(scene))){scene.textures.remove(RAPTOR_COMBAT_PACKED_KEY);return false;}
 scene.game.canvas.dataset.raptorCombatLayout='landscape-16-packed';
 return hasRaptorCombat(scene);
}
export function hasRaptorCombat(scene:Phaser.Scene):boolean{
 const key=combatTextureKey(scene);
 return scene.textures.exists(key)&&Array.from({length:16},(_,i)=>String(i)).every(f=>scene.textures.get(key).has(f));
}
/** Simulation clock is authoritative. Never apply damage from visual frame callbacks.
 * A07 0–3 cycle with ground distance; A08/09 two anticipation cells, impact,
 * return; A10 12–15 hurt only when not in a committed strike. */
export function raptorCombatPose(state:EnemyState,windupLeft:number,visual:CreatureVisualState):CombatPose|undefined{
 if(state.mode==='defeated'||state.health.current<=0||enemyPreparing(state)||(state.mode==='return'&&(state.calmLeft??0)>0))return undefined;
 if(state.mode==='chase'&&state.strike){
  const kind=state.strike.kind,spec=RAPTOR_STRIKES[kind],offset=kind==='bite'?4:8;
  if(windupLeft>0){
   const progress=clamp01(1-windupLeft/spec.windup);
   return {motion:kind,frame:offset+Math.min(1,Math.floor(progress*2))};
  }
  if(state.strike.recoveryLeft>0){
   const progress=clamp01(1-state.strike.recoveryLeft/spec.recovery);
   return {motion:kind,frame:offset+(progress<.45?2:3)};
  }
 }
 if((state.hurtLeft??0)>0){
  return {motion:'hurt',frame:12+Math.min(3,Math.floor(clamp01(1-(state.hurtLeft??0)/RAPTOR_HURT_MS)*4))};
 }
 if(state.mode==='chase'&&visual.motion==='chase'){
  const distance=Math.max(0,Number.isFinite(visual.distance)?visual.distance:0);
  return {motion:'run',frame:Math.floor(distance%RAPTOR_COMBAT_ATLAS.stepDistance/RAPTOR_COMBAT_ATLAS.stepDistance*4)};
 }
 return undefined;
}
