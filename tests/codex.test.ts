import { describe,it,expect } from 'vitest';
import { createInitialGameState } from '../src/core/model/gameState';
import { gameCatalog } from '../src/data/catalog';
import {claimShopStarter,placeDecoration,retrieveDecoration} from '../src/core/decoration/operations';
import {sellNpc} from '../src/core/trade/operations';
import { claimResinPreview } from '../src/core/codex/preview';
import { codexEntries,filterCodex } from '../src/core/codex/entries';
import { addItems,removeItems } from '../src/core/inventory/operations';
import { claimPreviewBlueprint,grantBlueprint,learnRecipe } from '../src/core/recipes/operations';
import { blueprintSources,hideBlueprint,canAcquireBlueprint } from '../src/core/recipes/quality';
import { previewBlueprintIds } from '../src/data/previewBlueprints';
import { decodeSave,encodeSave } from '../src/core/save/codec';
import type { ItemInstanceId } from '../src/core/model/ids';
const initial=createInitialGameState('player.test','旅人');
const time='2026-01-01T00:00:00.000Z';
const ids=()=>{let n=0;return ():ItemInstanceId=>`instance.codex_${++n}`;};
const entry=(s:typeof initial,id:string)=>codexEntries(s,gameCatalog).find(e=>e.itemId===id);
describe('codex discovery and blueprint tiers',()=>{
  it('unlocks resin once and retains discovery after discarding and save reload',()=>{
    expect(entry(initial,'item.resin')).toBeUndefined();
    const got=claimResinPreview(initial,gameCatalog,ids());
    expect(entry(got,'item.resin')?.unlocked).toBe(true);
    const removed=removeItems(got,gameCatalog,got.inventory[0]!.id,1);
    expect(removed.inventory).toEqual([]);
    expect(entry(removed,'item.resin')?.unlocked).toBe(true);
    expect(()=>claimResinPreview(removed,gameCatalog,ids())).toThrow();
    expect(decodeSave(encodeSave(removed,gameCatalog,time),gameCatalog)).toMatchObject({ok:true,envelope:{state:removed}});
  });
  it('reconstructs legacy held items, and remembers them after removal',()=>{
    const old={...initial,inventory:[{id:'instance.old' as const,definitionId:'item.wood' as const,quantity:1,rarity:'rare' as const,effects:[]}]};
    expect(entry(old,'item.wood')).toMatchObject({unlocked:true,rarity:'rare'});
    expect(entry(removeItems(old,gameCatalog,'instance.old',1),'item.wood')?.unlocked).toBe(true);
    const decoded=decodeSave(JSON.stringify({format:'project-epoch',schemaVersion:2,savedAt:time,state:old}),gameCatalog);
    expect(decoded).toMatchObject({ok:true,envelope:{state:{discoveredItems:[{definitionId:'item.wood',rarity:'rare'}]}}});
  });
  it('tracks distinct qualities without duplicate records and filters them',()=>{
    const gen=ids();
    let s=addItems(initial,gameCatalog,{definitionId:'item.stone',quantity:2,rarity:'common',effects:[]},gen);
    s=addItems(s,gameCatalog,{definitionId:'item.stone',quantity:1,rarity:'rare',effects:[]},gen);
    s=addItems(s,gameCatalog,{definitionId:'item.stone',quantity:1,rarity:'rare',effects:[]},gen);
    expect(s.discoveredItems).toHaveLength(2);
    expect(filterCodex(codexEntries(s,gameCatalog),'materials','石頭','material','common')).toHaveLength(1);
    expect(filterCodex(codexEntries(s,gameCatalog),'materials','石頭','material','rare')).toHaveLength(1);
  });
  it('does not unlock a blueprint until it is used, even if held or discarded',()=>{
    const got=claimPreviewBlueprint(initial,gameCatalog,'recipe.stone_axe',previewBlueprintIds,ids());
    expect(entry(got,'item.blueprint_axe')).toBeUndefined();
    const learned=learnRecipe(got,gameCatalog,'recipe.stone_axe',got.inventory[0]!.id);
    expect(entry(learned,'item.blueprint_axe')).toBeUndefined();
    expect(entry(learned,'item.stone_axe')).toBeUndefined();
  });
  it('assigns allowed sources by all six qualities and rejects wrong source',()=>{
    expect(blueprintSources.common).toEqual(['chest']);
    expect(blueprintSources.uncommon).toEqual(['chest']);
    expect(blueprintSources.rare).toEqual(['monster']);
    for(const q of ['epic','legendary','anomaly'] as const){
      expect(blueprintSources[q]).toEqual(['npc','quest','purchase']);
      expect(canAcquireBlueprint(q,'chest')).toBe(false);
      expect(hideBlueprint(q,false)).toBe(true);
      expect(hideBlueprint(q,true)).toBe(false);
    }
    expect(()=>grantBlueprint(initial,gameCatalog,'recipe.stone_axe','chest',ids())).toThrow();
    expect(grantBlueprint(initial,gameCatalog,'recipe.stone_axe','monster',ids()).inventory[0]?.rarity).toBe('rare');
  });
  it('does not expose any blueprint or uncrafted item, including high tiers',()=>{
    const learned={...initial,knownRecipeIds:['recipe.bone_blade' as const]};
    expect(codexEntries(learned,gameCatalog)).toEqual([]);
  });
  it('records only personally crafted outputs and keeps history after sale or loss',()=>{
    const gen=ids();
    let s=addItems(initial,gameCatalog,{definitionId:'item.stone_axe',quantity:1,rarity:'rare',effects:[],craftedBy:'player.other'},gen);
    expect(entry(s,'item.stone_axe')).toBeUndefined();
    s=addItems(s,gameCatalog,{definitionId:'item.stone_axe',quantity:1,rarity:'common',effects:[],craftedBy:initial.character.id},gen);
    expect(entry(s,'item.stone_axe')).toMatchObject({unlocked:true,rarity:'common',qualities:['common']});
    const removed=removeItems(s,gameCatalog,s.inventory[1]!.id,1);
    expect(entry(removed,'item.stone_axe')?.unlocked).toBe(true);
    expect(decodeSave(encodeSave(removed,gameCatalog,time),gameCatalog)).toMatchObject({ok:true,envelope:{state:removed}});
  });
  it('rejects unknown or duplicate discovery records in imported saves',()=>{
    for(const discoveredItems of [[{definitionId:'item.unknown',rarity:'common'}],[{definitionId:'item.stone',rarity:'bad'}],[{definitionId:'item.stone',rarity:'common'},{definitionId:'item.stone',rarity:'common'}]])
      expect(decodeSave(JSON.stringify({format:'project-epoch',schemaVersion:2,savedAt:time,state:{...initial,discoveredItems}}),gameCatalog)).toMatchObject({ok:false,code:'invalid_state'});
  });
});

describe('furniture codex',()=>{
 it('moves all decoration definitions to dedicated tab, initially locked and filterable',()=>{
  const entries=codexEntries(initial,gameCatalog);
  expect(filterCodex(entries,'furniture','','all','all')).toEqual([]);
  expect(filterCodex(entries,'furniture','','decoration','common').every(e=>!e.unlocked)).toBe(true);
  expect(filterCodex(entries,'materials','','decoration','all')).toEqual([]);
  expect(filterCodex(entries,'furniture','蕨','all','all')).toHaveLength(0);
 });
 it('retains furniture unlock after placement, retrieval, sale and reload',()=>{
  const got=claimShopStarter(initial,gameCatalog,ids());const item=got.inventory[0]!;
  const placed=placeDecoration(got,gameCatalog,item.id,{x:0,y:0,rotation:0});
  expect(entry(placed,item.definitionId)).toMatchObject({unlocked:true,tab:'furniture'});
  const sold=sellNpc(retrieveDecoration(placed,gameCatalog,item.id),gameCatalog,item.id,1);
  expect(entry(sold,item.definitionId)?.unlocked).toBe(true);
  const decoded=decodeSave(encodeSave(sold,gameCatalog,time),gameCatalog);
  expect(decoded.ok&&entry(decoded.envelope.state,item.definitionId)?.unlocked).toBe(true);
 });
});
