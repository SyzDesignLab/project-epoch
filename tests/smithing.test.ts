import {describe,it,expect} from 'vitest';
import {createInitialGameState} from '../src/core/model/gameState';
import {gameCatalog} from '../src/data/catalog';
import {addItems} from '../src/core/inventory/operations';
import {craftItems,inspectCraft,planCraft} from '../src/core/crafting/operations';
import {executeAdvanced,inspectAdvanced} from '../src/core/crafting/advanced';
import {smithStatus,smithLevel,workmanshipStats,addSmithXp} from '../src/core/crafting/smithing';
import {encodeSave,decodeSave} from '../src/core/save/codec';
import type {ItemInstanceId} from '../src/core/model/ids';
const axe='recipe.stone_axe' as const;
const blade='recipe.stone_blade' as const;
const recipe=gameCatalog.recipes.get(axe)!;
const output=gameCatalog.items.get(recipe.output.definitionId)!;
const now='2026-01-01T00:00:00.000Z';
function setup(xp:number){
 let n=0;const gen=():ItemInstanceId=>`instance.smith_${++n}`;
 let s={...createInitialGameState('player.test','旅人'),smithingXp:xp,knownRecipeIds:[axe,blade,'recipe.roasted_meat']} as ReturnType<typeof createInitialGameState>;
 for(const definitionId of ['item.stone','item.wood','item.fiber','item.dinosaur_meat','item.flint'] as const)
  s=addItems(s,gameCatalog,{definitionId,quantity:10,rarity:'common',effects:[]},gen);
 return {s,gen,request:{recipeId:axe,materials:planCraft(s,gameCatalog,axe,1)}};
}
describe('smithing mastery and workmanship',()=>{
 it('old saves begin at zero and retain existing inventory',()=>{
  const {s}=setup(0);const {smithingXp,...old}=s;
  expect(smithingXp).toBe(0);expect(smithLevel(old)).toBe(0);
  expect(decodeSave(encodeSave(old,gameCatalog,now),gameCatalog)).toMatchObject({ok:true,envelope:{state:old}});
 });
 it('initial blade is safe practice and cooking does not train smithing',()=>{
  const {s,gen}=setup(0);
  const trained=craftItems(s,gameCatalog,blade,2,gen);
  expect(trained.smithingXp).toBe(10);
  expect(trained.inventory.find(x=>x.definitionId==='item.stone_blade')?.workmanship).toEqual({grade:'flawless'});
  expect(craftItems(trained,gameCatalog,'recipe.roasted_meat',1,gen).smithingXp).toBe(10);
 });
 it('blocks basic bypass until required level, but allows failed attempts to train',()=>{
  const {s,gen,request}=setup(0);
  expect(inspectCraft(s,gameCatalog,axe).basicMaximum).toBe(0);
  expect(()=>craftItems(s,gameCatalog,axe,1,gen)).toThrow();
  const failed=executeAdvanced(s,gameCatalog,request,()=>.999,gen);
  expect(failed.outcome).toBe('failure');expect(failed.state.smithingXp).toBe(3);
  expect(failed.state.inventory.find(x=>x.definitionId==='item.stone')?.quantity).toBe(7);
  expect(failed.state.inventory.some(x=>x.definitionId==='item.stone_axe')).toBe(false);
 });
 it('has deterministic thresholds and chance totals',()=>{
  for(const [xp,chance,grade] of [[0,0,'rough'],[24,0,'rough'],[25,40,'rough'],[49,40,'rough'],[50,70,'imperfect'],[99,70,'imperfect'],[100,100,'flawless'],[199,100,'flawless'],[200,100,'masterwork'],[300,100,'masterwork'],[500,100,'masterwork']] as const){
   const {s,request}=setup(xp);
   expect(smithStatus(s,recipe,output)).toMatchObject({success:chance,grade});
   const odds=inspectAdvanced(s,gameCatalog,request).chances;
   expect(odds.reduce((sum,x)=>sum+x.percent,0)).toBe(100);
   expect(odds[0]?.percent).toBe(100-chance);
  }
 });
 it('randomly chooses a real defect and retains it on reload',()=>{
  const {s,gen,request}=setup(25);
  for(const [defectRoll,defect] of [[0,'attack'],[.99,'durability']] as const){
   let n=0;const result=executeAdvanced(s,gameCatalog,request,()=>n++===0?.99:defectRoll,gen);
   const item=result.state.inventory.find(x=>x.definitionId==='item.stone_axe')!;
   expect(item.workmanship).toEqual({grade:'rough',defect});
   const stats=workmanshipStats(output,item);
   expect(stats.find(x=>x.kind===defect)?.value).toBeLessThan(output.category==='tool'?output.baseEffects.find(x=>x.kind===defect)!.value:0);
   expect(decodeSave(encodeSave(result.state,gameCatalog,now),gameCatalog)).toMatchObject({ok:true,envelope:{state:result.state}});
  }
 });
 it('flawless at Lv1, fixed masterwork cap from Lv2 to Lv5 independent of rarity',()=>{
  const crafted=[100,200,300,500].map(xp=>{
   const {s,gen}=setup(xp);return craftItems(s,gameCatalog,axe,1,gen).inventory.find(x=>x.definitionId==='item.stone_axe')!;
  });
  expect(crafted[0]?.workmanship).toEqual({grade:'flawless'});
  expect(crafted.slice(1).every(x=>x.workmanship?.grade==='masterwork')).toBe(true);
  expect(workmanshipStats(output,crafted[0]!)).toEqual([{kind:'attack',value:3},{kind:'durability',value:20}]);
  for(const item of crafted.slice(1))expect(workmanshipStats(output,item)).toEqual([{kind:'attack',value:3.3},{kind:'durability',value:22}]);
 });
 it('cannot exceed max XP and rejects invalid imported workmanship or XP',()=>{
  const {s,gen}=setup(499);
  expect(addSmithXp(s,1,99,true).smithingXp).toBe(500);
  const crafted=craftItems(s,gameCatalog,axe,1,gen);
  const raw=(state:unknown)=>JSON.stringify({format:'project-epoch',schemaVersion:2,savedAt:now,state});
  expect(decodeSave(raw({...s,smithingXp:501}),gameCatalog)).toMatchObject({ok:false,code:'invalid_state'});
  const inventory=crafted.inventory.map(x=>x.definitionId==='item.stone_axe'?{...x,workmanship:{grade:'masterwork',defect:'attack'}}:x);
  expect(decodeSave(raw({...crafted,inventory}),gameCatalog)).toMatchObject({ok:false,code:'invalid_state'});
 });
});
