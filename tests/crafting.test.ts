import { describe,it,expect } from 'vitest';
import { createInitialGameState } from '../src/core/model/gameState';
import type { ItemInstanceId } from '../src/core/model/ids';
import { addItems } from '../src/core/inventory/operations';
import { craftItems,inspectCraft,planCraft,MAX_CRAFT_BATCH } from '../src/core/crafting/operations';
import { gameCatalog } from '../src/data/catalog';
import { codexEntries } from '../src/core/codex/entries';
import { decodeSave,encodeSave } from '../src/core/save/codec';
const id='recipe.stone_axe' as const;
const initial=createInitialGameState('player.test','旅人');
const ids=()=>{let i=0;return ():ItemInstanceId=>`instance.craft_${++i}`;};
function stocked(){
  const gen=ids();
  let state=addItems({...initial,smithingXp:100,knownRecipeIds:[id]},gameCatalog,{definitionId:'item.stone',quantity:6,rarity:'rare',effects:[]},gen);
  state=addItems(state,gameCatalog,{definitionId:'item.stone',quantity:3,rarity:'common',effects:[]},gen);
  state=addItems(state,gameCatalog,{definitionId:'item.wood',quantity:6,rarity:'common',effects:[]},gen);
  state=addItems(state,gameCatalog,{definitionId:'item.fiber',quantity:6,rarity:'common',effects:[]},gen);
  state=addItems(state,gameCatalog,{definitionId:'item.flint',quantity:3,rarity:'common',effects:[]},gen);
  return {state,gen};
}
describe('basic crafting',()=>{
  it('reports maximum based on limiting ingredient and learned state',()=>{
    const {state}=stocked();
    expect(inspectCraft(state,gameCatalog,id).maximum).toBe(3);
    expect(inspectCraft({...state,knownRecipeIds:[]},gameCatalog,id).maximum).toBe(0);
    expect(inspectCraft({...initial,knownRecipeIds:[id]},gameCatalog,id).maximum).toBe(0);
  });
  it('plans across stacks, lower quality first, without mutation',()=>{
    const {state}=stocked();
    expect(planCraft(state,gameCatalog,id,2).map(x=>[x.rarity,x.quantity])).toEqual([['common',3],['rare',3],['common',4],['common',4],['common',2]]);
    expect(state.inventory.map(x=>x.quantity)).toEqual([6,3,6,6,3]);
  });
  it('spends exact materials, keeps remaining stacks and records crafted outputs and creator',()=>{
    const {state,gen}=stocked();
    const next=craftItems(state,gameCatalog,id,2,gen);
    expect(next.inventory.filter(x=>x.definitionId==='item.stone').map(x=>x.quantity)).toEqual([3]);
    expect(next.inventory.find(x=>x.definitionId==='item.wood')?.quantity).toBe(2);
    const output=next.inventory.filter(x=>x.definitionId==='item.stone_axe');
    expect(output).toHaveLength(2);
    expect(output.every(x=>x.quantity===1&&x.rarity==='common'&&x.craftedBy===state.character.id&&x.effects.length===0)).toBe(true);
    expect(new Set(output.map(x=>x.id)).size).toBe(2);
    expect(next.knownRecipeIds).toEqual(state.knownRecipeIds);
    expect(next.currency).toBe(state.currency);
    expect(codexEntries(next,gameCatalog).find(x=>x.itemId==='item.stone_axe')?.unlocked).toBe(true);
    expect(state.inventory).toHaveLength(5);
  });
  it('rejects missing knowledge, invalid quantity, insufficient stock and unknown recipe',()=>{
    const {state,gen}=stocked();
    for(const count of [0,-1,1.5,4,Infinity,100])expect(()=>craftItems(state,gameCatalog,id,count,gen)).toThrow();
    expect(()=>craftItems({...state,knownRecipeIds:[]},gameCatalog,id,1,gen)).toThrow();
    expect(()=>craftItems(state,gameCatalog,'recipe.unknown',1,gen)).toThrow();
    expect(state.inventory.map(x=>x.quantity)).toEqual([6,3,6,6,3]);
  });
  it('rejects locked eras',()=>{
    const {state,gen}=stocked();
    const recipe=gameCatalog.recipes.get(id)!;
    const catalog={...gameCatalog,recipes:new Map(gameCatalog.recipes).set(id,{...recipe,requiredEra:'steam' as const})};
    expect(inspectCraft(state,catalog,id).maximum).toBe(0);
    expect(()=>craftItems(state,catalog,id,1,gen)).toThrow();
  });
  it('does not alter input when grant fails or reuses consumed ID',()=>{
    const {state}=stocked();
    const before=JSON.stringify(state);
    expect(()=>craftItems(state,gameCatalog,id,2,()=>state.inventory[1]!.id)).toThrow();
    expect(JSON.stringify(state)).toBe(before);
  });
  it('caps a batch and stacks consumables with same creator, not another creator',()=>{
    const gen=ids(), roast='recipe.roasted_meat' as const;
    let s=addItems({...initial,knownRecipeIds:[roast]},gameCatalog,{definitionId:'item.dinosaur_meat',quantity:105,rarity:'common',effects:[]},gen);
    s=addItems(s,gameCatalog,{definitionId:'item.roasted_meat',quantity:1,rarity:'common',craftedBy:'player.other',effects:[]},gen);
    expect(inspectCraft(s,gameCatalog,roast).maximum).toBe(MAX_CRAFT_BATCH);
    const a=craftItems(s,gameCatalog,roast,21,gen);
    const next=craftItems(a,gameCatalog,roast,2,gen);
    expect(next.inventory.filter(x=>x.definitionId==='item.roasted_meat').map(x=>x.quantity)).toEqual([1,20,3]);
    expect(decodeSave(encodeSave(next,gameCatalog,'2026-01-01T00:00:00.000Z'),gameCatalog)).toMatchObject({ok:true,envelope:{state:next}});
  });
});
