import { describe,it,expect } from 'vitest';
import { assetUrl, assetVariant, fitImage, itemIcon, stoneIcon, stoneSprites, rockSprites, terrainAssets, sceneAssets, eveWhiteAsset } from '../src/data/assets';
describe('stone artwork registry',()=>{
  it('maps only stone to its icon and leaves unprovided items on fallback',()=>{
    expect(itemIcon('item.stone')).toEqual(stoneIcon);
    expect(itemIcon('item.wood')).toBeUndefined();
    expect(itemIcon('item.flint')).toBeUndefined();
  });
  it('supports Pages subpath and relative Vite base',()=>{
    expect(assetUrl(stoneIcon,'./')).toBe('./assets/icons/items/primitive/stone.png');
    expect(assetUrl(stoneIcon,'/project-epoch/')).toBe('/project-epoch/assets/icons/items/primitive/stone.png');
    expect(assetUrl(stoneIcon,'/')).toBe('/assets/icons/items/primitive/stone.png');
  });
  it('has ten unique scene textures and deterministic visual variants',()=>{
    expect(sceneAssets).toHaveLength(10);
    expect(new Set(sceneAssets.map(x=>x.key)).size).toBe(10);
    expect(new Set(sceneAssets.map(x=>x.path)).size).toBe(10);
    expect(terrainAssets.map(x=>x.path)).toEqual(['fern-ground','moss-ground','dirt-ground','needle-litter'].map(name=>'assets/terrain/cretaceous/'+name+'.png'));
    expect(stoneSprites).toHaveLength(4);
    expect(rockSprites).toHaveLength(2);
    expect(assetVariant(stoneSprites,123,'resource.primitive_stone_1')).toEqual(assetVariant(stoneSprites,123,'resource.primitive_stone_1'));
    expect(new Set(Array.from({length:32},(_,i)=>assetVariant(stoneSprites,i,'stone')?.key)).size).toBe(4);
    expect(assetVariant([],0,'rock')).toBeUndefined();
  });
  it('has a separate companion asset without changing existing terrain texture registry',()=>{
    expect(eveWhiteAsset.key).toBe('eve.white.00');
    expect(assetUrl(eveWhiteAsset,'./')).toBe('./assets/sprites/companions/eve-white.webp');
  });
  it('preserves original image ratio inside bounding box',()=>{
    expect(fitImage(256,512,40,50)).toEqual({width:25,height:50});
    expect(fitImage(512,256,40,50)).toEqual({width:40,height:20});
    expect(()=>fitImage(0,512,40,50)).toThrow();
  });
});
