import type Phaser from 'phaser';
import {assetUrl} from '../../data/assets';
import {ALERT_TOTAL,RAPTOR_ALERT,enemyPreparing,type EnemyState} from '../systems/enemyAI';
import {RAPTOR_ATLAS} from './raptorAtlas';
export const RAPTOR_ALERT_ATLAS={key:'raptor.alert.sw.v1',path:'assets/sprites/creatures/raptor/alert-sw.webp',frameSize:256,frames:16,worldSize:RAPTOR_ATLAS.worldSize*256/192,footY:248/256,footX:.5} as const;
export function preloadRaptorAlert(scene:Phaser.Scene){
 if(!scene.textures.exists(RAPTOR_ALERT_ATLAS.key))scene.load.spritesheet(RAPTOR_ALERT_ATLAS.key,assetUrl(RAPTOR_ALERT_ATLAS),{frameWidth:256,frameHeight:256,endFrame:15});
}
export function hasRaptorAlert(scene:Phaser.Scene){
 return scene.textures.exists(RAPTOR_ALERT_ATLAS.key)&&Array.from({length:16},(_,i)=>String(i)).every(f=>scene.textures.get(RAPTOR_ALERT_ATLAS.key).has(f));
}
/** Return undefined for ordinary movement. Angry running is a separate future atlas. */
export function raptorAlertFrame(state:EnemyState,moving:boolean,elapsed:number):number|undefined{
 if(state.mode==='defeated'||state.health.current<=0)return undefined;
 if(enemyPreparing(state)){
  const passed=ALERT_TOTAL-(state.alertLeft??0);
  if(passed<RAPTOR_ALERT.raise)return Math.max(0,Math.min(7,Math.floor(passed/RAPTOR_ALERT.raise*8)));
  const threat=[12,13,12,11] as const;
  return threat[Math.min(3,Math.max(0,Math.floor((passed-RAPTOR_ALERT.raise)/RAPTOR_ALERT.threat*4)))];
 }
 if(state.mode==='return'&&(state.calmLeft??0)>0)return Math.max(0,Math.min(7,Math.ceil((state.calmLeft??0)/RAPTOR_ALERT.calm*8)-1));
 if(state.mode==='chase'&&!moving)return 8+Math.floor(Math.max(0,elapsed)%1000/250);
 return undefined;
}
