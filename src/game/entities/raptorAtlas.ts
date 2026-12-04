import type Phaser from 'phaser';
import {RAPTOR_SIZE_STANDARD} from './raptorSizeStandard';
import {assetUrl} from '../../data/assets';
import type {CreatureVisualState,CreatureDirection} from './creatureMotion';
/** One drawn 16-frame sheet. Only left three-quarter art and its mirror exist yet. */
export const RAPTOR_ATLAS={key:'raptor.basic.sw.v1',path:'assets/sprites/creatures/raptor/basic-sw.webp',frameSize:192,frames:16,worldSize:RAPTOR_SIZE_STANDARD.basicWorld,footY:186/192,leftFootX:.42,stepDistance:48} as const;
export function isRaptor(id:string){return id==='enemy.primitive_raptor'||id.startsWith('enemy.raptor_');}
export function preloadRaptorArt(scene:Phaser.Scene){
 if(!scene.textures.exists(RAPTOR_ATLAS.key))scene.load.spritesheet(RAPTOR_ATLAS.key,assetUrl(RAPTOR_ATLAS),{frameWidth:RAPTOR_ATLAS.frameSize,frameHeight:RAPTOR_ATLAS.frameSize,endFrame:RAPTOR_ATLAS.frames-1});
}
export function hasRaptorArt(scene:Phaser.Scene){
 return scene.textures.exists(RAPTOR_ATLAS.key)&&scene.textures.get(RAPTOR_ATLAS.key).has('15');
}
/** Keep the last side through vertical headings until distinct N/S art is available. */
export function raptorMirror(direction:CreatureDirection,previous:boolean){
 return direction==='E'||direction==='NE'||direction==='SE'?true:direction==='W'||direction==='NW'||direction==='SW'?false:previous;
}
export function raptorFrame(state:CreatureVisualState,phase=0):number{
 if(state.motion==='walk'||state.motion==='chase'){
  return 4+Math.floor((state.distance%RAPTOR_ATLAS.stepDistance)/RAPTOR_ATLAS.stepDistance*8);
 }
 if(state.motion==='look')return 12+Math.min(3,Math.floor(state.elapsed/300));
 if(state.motion==='defeated')return 0;
 const time=(state.elapsed+phase)%4000;
 return time<1400?0:time<2400?1:time<3750?2:3;
}
export function raptorPhase(id:string){return [...id].reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,0)%4000;}
