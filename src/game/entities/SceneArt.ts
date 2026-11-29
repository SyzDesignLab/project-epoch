import type Phaser from 'phaser';
import { assetUrl, fitImage, sceneAssets, type ImageAsset } from '../../data/assets';

export function preloadSceneArt(scene:Phaser.Scene) {
  for(const asset of sceneAssets) if(!scene.textures.exists(asset.key)) scene.load.image(asset.key,assetUrl(asset));
}
/** Return undefined for missing files; callers draw the original geometry instead. */
export function sceneImage(scene:Phaser.Scene,asset:ImageAsset|undefined,x:number,y:number,maxWidth:number,maxHeight:number):Phaser.GameObjects.Image|undefined {
  if(!asset||!scene.textures.exists(asset.key))return undefined;
  const image=scene.add.image(x,y,asset.key);
  const dimensions=fitImage(image.width,image.height,maxWidth,maxHeight);
  return image.setDisplaySize(dimensions.width,dimensions.height).setOrigin(0.5,1);
}
