import type Phaser from 'phaser';
import {assetUrl} from '../../data/assets';
import {enemyPreparing,type EnemyState} from '../systems/enemyAI';
import {RAPTOR_STRIKES,RAPTOR_HURT_MS} from '../systems/raptorCombat';
import {RAPTOR_ALERT_ATLAS,raptorAlertCellSize} from './raptorAlertAtlas';
import type {CreatureVisualState} from './creatureMotion';

export const RAPTOR_COMBAT_ATLAS={key:'raptor.combat.sw.png.v1',path:'assets/sprites/creatures/raptor/combat-sw.png',frames:16,worldSize:RAPTOR_ALERT_ATLAS.worldSize,footX:.5,footY:248/256,stepDistance:48} as const;
export type RaptorCombatMotion='run'|'bite'|'tail'|'hurt';
export interface CombatPose {motion:RaptorCombatMotion;frame:number}
const clamp01=(n:number)=>Math.max(0,Math.min(1,Number.isFinite(n)?n:0));
export function preloadRaptorCombat(scene:Phaser.Scene){
 if(!scene.textures.exists(RAPTOR_COMBAT_ATLAS.key))scene.load.image(RAPTOR_COMBAT_ATLAS.key,assetUrl(RAPTOR_COMBAT_ATLAS));
}
export function prepareRaptorCombat(scene:Phaser.Scene):boolean{
 if(!scene.textures.exists(RAPTOR_COMBAT_ATLAS.key))return false;
 const texture=scene.textures.get(RAPTOR_COMBAT_ATLAS.key),source=texture.getSourceImage();
 const cell=raptorAlertCellSize(source.width,source.height);
 if(cell===undefined)return false;
 for(let i=0;i<RAPTOR_COMBAT_ATLAS.frames;i++)if(!texture.has(String(i)))texture.add(String(i),0,(i%4)*cell,Math.floor(i/4)*cell,cell,cell);
 return hasRaptorCombat(scene);
}
export function hasRaptorCombat(scene:Phaser.Scene):boolean{
 return scene.textures.exists(RAPTOR_COMBAT_ATLAS.key)&&Array.from({length:16},(_,i)=>String(i)).every(f=>scene.textures.get(RAPTOR_COMBAT_ATLAS.key).has(f));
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
