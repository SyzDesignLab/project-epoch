/// <reference types="vite/client" />
import type { ItemDefinitionId } from '../core/model/ids';

export interface ImageAsset { readonly key: string; readonly path: string }
export const stoneIcon: ImageAsset = { key: 'item.stone.icon', path: 'assets/icons/items/primitive/stone.png' };
export const stoneSprites: readonly ImageAsset[] = ['a','b','c','d'].map(letter=>({key:'resource.stone.'+letter,path:'assets/sprites/resources/primitive/stone-'+letter+'.png'}));
export const rockSprites: readonly ImageAsset[] = ['a','b'].map(letter=>({key:'obstacle.rock.'+letter,path:'assets/environments/primitive/rocks/rock-large-'+letter+'.png'}));
export const terrainAssets = ['fern-ground','moss-ground','dirt-ground','needle-litter'].map(name=>({key:'terrain.'+name,path:'assets/terrain/cretaceous/'+name+'.png'}));
export const eveWhiteAsset:ImageAsset={key:'eve.white.00',path:'assets/sprites/companions/eve-white.webp'};
export const sceneAssets = [...stoneSprites,...rockSprites,...terrainAssets];
export function itemIcon(id: ItemDefinitionId): ImageAsset | undefined {
  return id==='item.stone'?stoneIcon:undefined;
}
/** Vite base './' supports both a root dev server and the project Pages subpath. */
export function assetUrl(asset: ImageAsset, base=import.meta.env.BASE_URL):string {
  return base.replace(/\/?$/,'/')+asset.path;
}
export function assetVariant(assets: readonly ImageAsset[], seed: number, identity: string): ImageAsset | undefined {
  let hash=seed>>>0;
  for(let i=0;i<identity.length;i++) hash=Math.imul(hash^identity.charCodeAt(i),16777619)>>>0;
  return assets.length?assets[hash%assets.length]:undefined;
}
export function fitImage(width:number,height:number,maxWidth:number,maxHeight:number) {
  if (![width,height,maxWidth,maxHeight].every(n=>Number.isFinite(n)&&n>0)) throw new Error('Invalid image dimensions');
  const scale=Math.min(maxWidth/width,maxHeight/height);
  return {width:width*scale,height:height*scale};
}
