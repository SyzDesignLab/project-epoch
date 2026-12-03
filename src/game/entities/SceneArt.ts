import type Phaser from 'phaser';
import {RAPTOR_ART} from '../creatures/raptorArt';
import { assetUrl, fitImage, sceneAssets, type ImageAsset } from '../../data/assets';

export function preloadSceneArt(scene:Phaser.Scene) {
  if(!scene.textures.exists(RAPTOR_ART.key))scene.load.spritesheet(RAPTOR_ART.key,assetUrl(RAPTOR_ART),{frameWidth:RAPTOR_ART.frameWidth,frameHeight:RAPTOR_ART.frameHeight});
  for(const asset of sceneAssets) if(!scene.textures.exists(asset.key)) scene.load.image(asset.key,assetUrl(asset));
}
/** Return undefined for missing files; callers draw the original geometry instead. */
export function sceneImage(scene:Phaser.Scene,asset:ImageAsset|undefined,x:number,y:number,maxWidth:number,maxHeight:number):Phaser.GameObjects.Image|undefined {
  if(!asset||!scene.textures.exists(asset.key))return undefined;
  const image=scene.add.image(x,y,asset.key);
  const dimensions=fitImage(image.width,image.height,maxWidth,maxHeight);
  return image.setDisplaySize(dimensions.width,dimensions.height).setOrigin(0.5,1);
}
