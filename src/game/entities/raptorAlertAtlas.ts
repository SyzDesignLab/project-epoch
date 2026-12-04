import type Phaser from 'phaser';
import {assetUrl} from '../../data/assets';
import {ALERT_TOTAL,RAPTOR_ALERT,enemyPreparing,type EnemyState} from '../systems/enemyAI';
import {RAPTOR_SIZE_STANDARD} from './raptorSizeStandard';
export const RAPTOR_ALERT_ATLAS={key:'raptor.alert.sw.png.v2',path:'assets/sprites/creatures/raptor/alert-sw.png',frameSize:256,frames:16,worldSize:RAPTOR_SIZE_STANDARD.alertWorld,footY:248/256,footX:.5} as const;
export function preloadRaptorAlert(scene:Phaser.Scene){
 if(!scene.textures.exists(RAPTOR_ALERT_ATLAS.key))scene.load.image(RAPTOR_ALERT_ATLAS.key,assetUrl(RAPTOR_ALERT_ATLAS));
}
/** Accept a square 4×4 PNG at the delivered resolution; use normalized foot anchors. */
export function raptorAlertCellSize(width:number,height:number):number|undefined{
 if(!Number.isInteger(width)||!Number.isInteger(height)||width!==height||width<768||width%4!==0)return undefined;
 return width/4;
}
export function prepareRaptorAlert(scene:Phaser.Scene):boolean{
 if(!scene.textures.exists(RAPTOR_ALERT_ATLAS.key))return false;
 const texture=scene.textures.get(RAPTOR_ALERT_ATLAS.key);
 const source=texture.getSourceImage();
 const cell=raptorAlertCellSize(source.width,source.height);
 if(cell===undefined)return false;
 for(let i=0;i<RAPTOR_ALERT_ATLAS.frames;i++){
  const name=String(i);
  if(!texture.has(name))texture.add(name,0,(i%4)*cell,Math.floor(i/4)*cell,cell,cell);
 }
 return hasRaptorAlert(scene);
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
