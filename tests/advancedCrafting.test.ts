import {describe,it,expect,vi} from 'vitest';
import {createInitialGameState} from '../src/core/model/gameState';
import {addItems} from '../src/core/inventory/operations';
import {craftChances,rollOutcome,inspectAdvanced,executeAdvanced,type AdvancedRequest} from '../src/core/crafting/advanced';
import {gameCatalog} from '../src/data/catalog';
import {codexEntries} from '../src/core/codex/entries';
import {encodeSave,decodeSave} from '../src/core/save/codec';
import type {ItemInstanceId} from '../src/core/model/ids';
const recipeId='recipe.stone_blade' as const;
function setup(){
 let n=0;const gen=():ItemInstanceId=>`instance.adv_${++n}`;
 let s={...createInitialGameState('player.test','旅人'),knownRecipeIds:[recipeId]} as ReturnType<typeof createInitialGameState>;
 for(const grant of [{definitionId:'item.stone',quantity:2,rarity:'common'},{definitionId:'item.stone',quantity:2,rarity:'epic'},{definitionId:'item.fiber',quantity:1,rarity:'common'},{definitionId:'item.flint',quantity:2,rarity:'common'},{definitionId:'item.wood',quantity:1,rarity:'common'}] as const)
   s=addItems(s,gameCatalog,{...grant,effects:[]},gen);
 const request:AdvancedRequest={recipeId,materials:[{instanceId:s.inventory[0]!.id,quantity:2},{instanceId:s.inventory[2]!.id,quantity:1},{instanceId:s.inventory[3]!.id,quantity:1},{instanceId:s.inventory[4]!.id,quantity:1}]};
 return {s,gen,request};
}
describe('advanced crafting',()=>{
 it('keeps all odds nonnegative and exactly 100 for every supported score',()=>{
  for(let score=0;score<=3;score++)for(const extra of [false,true]){
   const odds=craftChances(score,extra);
   expect(odds.reduce((sum,x)=>sum+x.percent,0)).toBe(100);
   expect(odds.every(x=>x.percent>=0)).toBe(true);
  }
  expect(craftChances(0,false).map(x=>x.percent)).toEqual([5,55,25,12,3]);
  expect(craftChances(0,true).map(x=>x.percent)).toEqual([8,45,29,15,3]);
 });
 it('rolls deterministic boundary values and rejects invalid random input',()=>{
  const odds=craftChances(0,false);
  for(const [roll,outcome] of [[0,'failure'],[.05,'common'],[.60,'uncommon'],[.85,'rare'],[.97,'epic'],[.999,'epic']] as const)expect(rollOutcome(odds,()=>roll)).toBe(outcome);
  for(const value of [-1,1,NaN,Infinity])expect(()=>rollOutcome(odds,()=>value)).toThrow();
 });
 it('manual split selection uses actual stack rarity and improves odds',()=>{
  const {s,request}=setup();
  const mixed={...request,materials:[{instanceId:s.inventory[0]!.id,quantity:1},{instanceId:s.inventory[1]!.id,quantity:1},...request.materials.slice(1)]};
  expect(inspectAdvanced(s,gameCatalog,mixed).score).toBe(0);
  const higher={...request,materials:[{instanceId:s.inventory[1]!.id,quantity:2},...request.materials.slice(1)]};
  expect(inspectAdvanced(s,gameCatalog,higher).score).toBe(1);
  expect(inspectAdvanced(s,gameCatalog,higher).chances.find(x=>x.outcome==='epic')?.percent).toBe(5);
 });
 it('rejects missing, duplicate, foreign, excessive or fractional stack selection before rolling',()=>{
  const {s,request,gen}=setup();
  const rng=vi.fn(()=>.99);
  for(const materials of [[],[...request.materials,request.materials[0]!],[{instanceId:'instance.missing' as const,quantity:2},request.materials[1]!],[{...request.materials[0]!,quantity:3},request.materials[1]!],[{...request.materials[0]!,quantity:1.5},request.materials[1]!],[{instanceId:s.inventory[4]!.id,quantity:1},request.materials[1]!]])
   expect(()=>executeAdvanced(s,gameCatalog,{...request,materials},rng,gen)).toThrow();
  expect(rng).not.toHaveBeenCalled();
 });
 it('validates learned recipe, era, custom name and incompatible extra',()=>{
  const {s,request}=setup();
  expect(()=>inspectAdvanced({...s,knownRecipeIds:[]},gameCatalog,request)).toThrow();
  const recipe=gameCatalog.recipes.get(recipeId)!;
  const locked={...gameCatalog,recipes:new Map(gameCatalog.recipes).set(recipeId,{...recipe,requiredEra:'steam' as const})};
  expect(()=>inspectAdvanced(s,locked,request)).toThrow();
  expect(()=>inspectAdvanced(s,gameCatalog,{...request,customName:'字'.repeat(49)})).toThrow();
  expect(()=>inspectAdvanced(s,gameCatalog,{...request,extraId:s.inventory[4]!.id})).toThrow();
  expect(()=>inspectAdvanced(s,gameCatalog,{...request,extraId:'instance.missing'})).toThrow();
 });
 it('creates named epic item with modifier, creator, exact material cost and codex history',()=>{
  const {s,request,gen}=setup();
  const next=executeAdvanced(s,gameCatalog,{...request,extraId:s.inventory[3]!.id,customName:'  旅人的石刀  '},()=>.99,gen);
  expect(next).toMatchObject({outcome:'epic',quantity:1,customName:'旅人的石刀',effects:[{kind:'attack',value:2}]});
  expect(next.state.inventory.find(x=>x.definitionId==='item.stone_blade')).toMatchObject({rarity:'epic',craftedBy:s.character.id,customName:'旅人的石刀',effects:[{kind:'attack',value:2}]});
  expect(next.state.inventory.filter(x=>x.definitionId==='item.stone').map(x=>x.quantity)).toEqual([2]);
  expect(next.state.inventory.some(x=>x.definitionId==='item.flint'||x.definitionId==='item.fiber')).toBe(false);
  expect(codexEntries(next.state,gameCatalog).find(x=>x.itemId==='item.stone_blade')).toMatchObject({unlocked:true,rarity:'epic'});
  expect(decodeSave(encodeSave(next.state,gameCatalog,'2026-01-01T00:00:00.000Z'),gameCatalog)).toMatchObject({ok:true,envelope:{state:next.state}});
 });
 it('failed experiment consumes exact selected materials but no output, knowledge or unrelated materials lost',()=>{
  const {s,request,gen}=setup();
  const result=executeAdvanced(s,gameCatalog,{...request,extraId:s.inventory[3]!.id},()=>0,gen);
  expect(result).toMatchObject({outcome:'failure',quantity:0,effects:[]});
  expect(result.state.inventory.map(x=>x.definitionId)).toEqual(['item.stone']);
  expect(result.state.knownRecipeIds).toEqual(s.knownRecipeIds);
  expect(result.state.currency).toBe(s.currency);
  expect(codexEntries(result.state,gameCatalog).find(x=>x.itemId==='item.stone_blade')).toBeUndefined();
  expect(s.inventory).toHaveLength(5);
 });
 it('rejects recycled IDs without mutating original',()=>{
  const {s,request}=setup();const before=JSON.stringify(s);
  expect(()=>executeAdvanced(s,gameCatalog,request,()=>.5,()=>s.inventory[0]!.id)).toThrow();
  expect(JSON.stringify(s)).toBe(before);
 });
});
