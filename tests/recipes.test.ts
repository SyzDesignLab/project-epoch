import {craftItems} from '../src/core/crafting/operations';
import {codexEntries} from '../src/core/codex/entries';
import { describe,it,expect } from 'vitest';
import { createInitialGameState } from '../src/core/model/gameState';
import type { ItemInstanceId } from '../src/core/model/ids';
import { addItems,removeItems } from '../src/core/inventory/operations';
import { claimPreviewBlueprint,inspectRecipe,learnRecipe } from '../src/core/recipes/operations';
import { gameCatalog } from '../src/data/catalog';
import { previewBlueprintIds } from '../src/data/previewBlueprints';
import { encodeSave,decodeSave } from '../src/core/save/codec';
const initial=createInitialGameState('player.test','旅人');
const recipe=gameCatalog.recipes.get('recipe.stone_axe')!;
const ids=()=>{let i=0;return ():ItemInstanceId=>`instance.recipe_${++i}`;};
const claim=(state=initial)=>claimPreviewBlueprint(state,gameCatalog,recipe.id,previewBlueprintIds,ids());
describe('blueprints and recipe knowledge',()=>{
  it('claims an allowed missing blueprint without changing knowledge or currency',()=>{
    const next=claim();
    expect(next.inventory[0]?.definitionId).toBe(recipe.blueprintId);
    expect(next.knownRecipeIds).toEqual([]);
    expect(next.currency).toBe(initial.currency);
    expect(initial.inventory).toEqual([]);
    expect(()=>claim(next)).toThrow();
  });
  it('rejects unknown and unauthorized preview claims',()=>{
    expect(()=>claimPreviewBlueprint(initial,gameCatalog,'recipe.unknown',previewBlueprintIds,ids())).toThrow();
    expect(()=>claimPreviewBlueprint(initial,gameCatalog,recipe.id,[],ids())).toThrow();
  });
  it('allows reacquisition after discarding an unlearned preview copy',()=>{
    const next=claim();
    expect(claim(removeItems(next,gameCatalog,next.inventory[0]!.id,1)).inventory).toHaveLength(1);
  });
  it('consumes one exact blueprint and learns without any ingredients',()=>{
    const next=claim();
    const learned=learnRecipe(next,gameCatalog,recipe.id,next.inventory[0]!.id);
    expect(learned.inventory).toEqual([]);
    expect(learned.knownRecipeIds).toEqual([recipe.id]);
    expect(next.inventory).toHaveLength(1);
    expect(()=>claim(learned)).toThrow();
    expect(()=>learnRecipe(learned,gameCatalog,recipe.id,next.inventory[0]!.id)).toThrow();
  });
  it('rejects mismatched or absent instances without consuming anything',()=>{
    const next=claim();
    expect(()=>learnRecipe(next,gameCatalog,'recipe.stone_blade',next.inventory[0]!.id)).toThrow();
    expect(()=>learnRecipe(next,gameCatalog,recipe.id,'instance.missing')).toThrow();
    expect(next.inventory).toHaveLength(1);
  });
  it('preserves extra blueprint copies and unrelated inventory',()=>{
    const gen=ids();
    let s=addItems(initial,gameCatalog,{definitionId:recipe.blueprintId,quantity:2,rarity:'rare',effects:[]},gen);
    s=addItems(s,gameCatalog,{definitionId:'item.wood',quantity:3,rarity:'common',effects:[]},gen);
    const learned=learnRecipe(s,gameCatalog,recipe.id,s.inventory[0]!.id);
    expect(learned.inventory).toEqual(s.inventory.slice(1));
  });
  it('counts all split stacks and rarities by definition, reports deficits independently of learning',()=>{
    const gen=ids();
    let s=addItems(initial,gameCatalog,{definitionId:'item.stone',quantity:1,rarity:'rare',effects:[]},gen);
    s=addItems(s,gameCatalog,{definitionId:'item.stone',quantity:1,rarity:'common',effects:[]},gen);
    expect(inspectRecipe(s,gameCatalog,recipe)).toMatchObject({learned:false,materialsReady:false,materials:[{held:2,missing:1},{held:0,missing:2},{held:0,missing:2},{held:0,missing:1}]});
    for(const requirement of [{definitionId:'item.stone',quantity:1},{definitionId:'item.wood',quantity:2},{definitionId:'item.fiber',quantity:2},{definitionId:'item.flint',quantity:1}] as const)s=addItems(s,gameCatalog,{...requirement,rarity:'common',effects:[]},gen);
    expect(inspectRecipe(s,gameCatalog,recipe).materialsReady).toBe(true);
  });
  it('blocks future era acquisition and learning even if a blueprint is held',()=>{
    const future={...recipe,requiredEra:'steam' as const};
    const catalog={...gameCatalog,recipes:new Map(gameCatalog.recipes).set(recipe.id,future)};
    const s=claim();
    expect(inspectRecipe(s,catalog,future).eraReady).toBe(false);
    expect(()=>claimPreviewBlueprint(initial,catalog,recipe.id,previewBlueprintIds,ids())).toThrow();
    expect(()=>learnRecipe(s,catalog,recipe.id,s.inventory[0]!.id)).toThrow();
  });
  it('round trips learned recipes in existing schema and keeps old saves compatible',()=>{
    const s=claim();
    const learned=learnRecipe(s,gameCatalog,recipe.id,s.inventory[0]!.id);
    for(const state of [initial,learned])expect(decodeSave(encodeSave(state,gameCatalog,'2026-01-01T00:00:00.000Z'),gameCatalog)).toMatchObject({ok:true,envelope:{schemaVersion:2,state}});
  });
});

describe('new primitive stone tools',()=>{
 it.each(['recipe.stone_shovel','recipe.stone_pickaxe'] as const)('learns and crafts %s using all four materials',id=>{
  const gen=ids(),r=gameCatalog.recipes.get(id)!;
  let s=claimPreviewBlueprint({...initial,smithingXp:100},gameCatalog,id,previewBlueprintIds,gen);
  s=learnRecipe(s,gameCatalog,id,s.inventory[0]!.id);
  expect(s.inventory).toEqual([]);
  expect(codexEntries(s,gameCatalog).some(e=>e.itemId===r.output.definitionId)).toBe(false);
  expect(r.ingredients.map(x=>x.definitionId)).toEqual(['item.stone','item.wood','item.fiber','item.flint']);
  for(const ingredient of r.ingredients)s=addItems(s,gameCatalog,{...ingredient,rarity:'common',effects:[]},gen);
  s=craftItems(s,gameCatalog,id,1,gen);
  expect(s.inventory).toHaveLength(1);
  expect(s.inventory[0]?.definitionId).toBe(r.output.definitionId);
  expect(codexEntries(s,gameCatalog).find(e=>e.itemId===r.output.definitionId)?.unlocked).toBe(true);
 });
});
