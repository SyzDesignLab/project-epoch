import type Phaser from 'phaser';
import {raptorRegistration,type RaptorSizeFamily} from './raptorSizeStandard';
/** Game and lab use identical geometry; no pose changes its source scale. */
export function applyRaptorSprite(sprite:Phaser.GameObjects.Sprite,key:string,frame:number,family:RaptorSizeFamily,mirrored=false){
 const r=raptorRegistration(family);
 if(sprite.texture.key!==key)sprite.setTexture(key,frame);
 else if(String(sprite.frame.name)!==String(frame))sprite.setFrame(frame,false,false);
 sprite.setDisplaySize(r.size,r.size).setFlipX(mirrored).setOrigin(mirrored?1-r.footX:r.footX,r.footY);
}
