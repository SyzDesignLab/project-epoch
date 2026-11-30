import {describe,it,expect} from 'vitest';
import {createInitialGameState} from '../src/core/model/gameState';
import {gameCatalog} from '../src/data/catalog';
import {technologies,findTechnology} from '../src/data/technologies';
import {researchView,validateTechnologyDefinitions} from '../src/core/technology/rules';
import {researchTechnology} from '../src/core/technology/operations';
import {addItems} from '../src/core/inventory/operations';
import {claimShopStarter,placeDecoration,retrieveDecoration} from '../src/core/decoration/operations';
import {chooseDialogue} from '../src/core/dialogue/operations';
import {acceptQuest,claimQuest} from '../src/core/quests/operations';
import {encodeSave,decodeSave} from '../src/core/save/codec';
import type {ItemDefinitionId,ItemInstanceId} from '../src/core/model/ids';
import type {GameState} from '../src/core/model/gameState';
const initial=createInitialGameState('player.test','旅人');
const now='2026-01-01T00:00:00.000Z';
const research=(s:GameState,id:string)=>researchTechnology(s,gameCatalog,'tech.'+id);
const view=(s:GameState,id:string)=>researchView(s,findTechnology('tech.'+id)!);
function setup(){
 let n=0;const gen=():ItemInstanceId=>`instance.tech_${++n}`;
 let s:GameState={...initial,knownRecipeIds:['recipe.stone_blade','recipe.roasted_meat'],smithingXp:100};
 for(const definitionId of ['item.stone','item.wood','item.fiber','item.flint','item.bone','item.clay','item.berries'] as ItemDefinitionId[])
  s=addItems(s,gameCatalog,{definitionId,quantity:30,rarity:'common',effects:[]},gen);
 s=addItems(s,gameCatalog,{definitionId:'item.stone_blade',quantity:1,rarity:'common',craftedBy:s.character.id,effects:[]},gen);
 s=claimShopStarter(s,gameCatalog,gen);
 const planter=s.inventory.find(i=>i.definitionId==='item.fern_planter')!;
 s=placeDecoration(s,gameCatalog,planter.id,{x:0,y:0,rotation:0});
 s=chooseDialogue(chooseDialogue(s,gameCatalog,'npc.merchant','welcome','trade'),gameCatalog,'npc.merchant','trade','trade_end',()=>.99);
 s=claimQuest(acceptQuest(s,gameCatalog,'quest.merchant_supplies'),gameCatalog,'quest.merchant_supplies',gen);
 return {s,gen,planter};
}
describe('technology research',()=>{
 it('validates acyclic authored graph, references and seven nodes',()=>{
  expect(validateTechnologyDefinitions(gameCatalog)).toEqual([]);
  expect(technologies).toHaveLength(7);
  expect(validateTechnologyDefinitions({...gameCatalog,items:new Map()})).not.toEqual([]);
 });
 it('keeps old saves empty and rejects unknown or unmet research',()=>{
  expect(decodeSave(encodeSave(initial,gameCatalog,now),gameCatalog)).toMatchObject({ok:true,envelope:{state:initial}});
  expect(view(initial,'stonecraft').ready).toBe(false);
  expect(()=>research(initial,'stonecraft')).toThrow();
  expect(()=>research(initial,'unknown')).toThrow();
 });
 it('requires recipes and consumes exact low rarity material quantities only once',()=>{
  const {s,gen}=setup();
  const noRecipe={...s,knownRecipeIds:['recipe.roasted_meat'] as const};
  expect(()=>research(noRecipe,'stonecraft')).toThrow();
  let mixed=addItems(s,gameCatalog,{definitionId:'item.stone',quantity:7,rarity:'rare',effects:[]},gen);
  const before=mixed.inventory.find(i=>i.definitionId==='item.stone'&&i.rarity==='common')!.quantity;
  mixed=research(mixed,'stonecraft');
  expect(mixed.inventory.find(i=>i.definitionId==='item.stone'&&i.rarity==='common')?.quantity).toBe(before-3);
  expect(mixed.inventory.find(i=>i.definitionId==='item.stone'&&i.rarity==='rare')?.quantity).toBe(7);
  expect(view(mixed,'stonecraft').learned).toBe(true);
  expect(()=>research(mixed,'stonecraft')).toThrow();
 });
 it('checks prerequisites, smithing threshold and current shop appeal',()=>{
  const {s,planter}=setup();
  expect(()=>research(s,'metallurgy')).toThrow();
  const a=research({...s,smithingXp:99},'stonecraft');
  expect(()=>research(a,'metallurgy')).toThrow();
  expect(view({...a,smithingXp:100},'metallurgy').ready).toBe(true);
  const empty=retrieveDecoration(s,gameCatalog,planter.id);
  expect(()=>research(empty,'settlement')).toThrow();
  const settled=research(s,'settlement');
  const removed=retrieveDecoration(settled,gameCatalog,planter.id);
  expect(decodeSave(encodeSave(removed,gameCatalog,now),gameCatalog)).toMatchObject({ok:true,envelope:{state:removed}});
 });
 it('requires completed normal quest and sufficient currency for exchange',()=>{
  const {s}=setup();
  const a=research(s,'settlement');
  const {quests,...without}=a;
  expect(quests?.[0]?.status).toBe('claimed');
  expect(()=>research(without,'exchange')).toThrow();
  expect(()=>research({...a,currency:9},'exchange')).toThrow();
  expect(research(a,'exchange').currency).toBe(a.currency-10);
 });
 it('supports independent branch order and unlocks ancient only when all three converge',()=>{
  const {s}=setup();
  const a=research(research(s,'fire'),'agriculture');
  expect(()=>research(a,'ancient_gateway')).toThrow();
  const b=research(research(a,'settlement'),'exchange');
  const c=research(research(b,'stonecraft'),'metallurgy');
  expect(c.civilization.unlockedEraIds).toEqual(['primitive']);
  const final=research(c,'ancient_gateway');
  expect(final.researchedTechIds).toHaveLength(7);
  expect(final.civilization).toEqual({currentEra:'primitive',unlockedEraIds:['primitive','ancient']});
  expect(final.character).toEqual(s.character);
  expect(final.knownRecipeIds).toEqual(s.knownRecipeIds);
  expect(decodeSave(encodeSave(final,gameCatalog,now),gameCatalog)).toMatchObject({ok:true,envelope:{state:final}});
  expect(()=>research(final,'ancient_gateway')).toThrow();
 });
 it('rejects malformed imports and missing permanent prerequisites but accepts legacy unlocked eras',()=>{
  const {s}=setup();
  const a=research(s,'stonecraft');
  for(const researchedTechIds of [null,['tech.unknown'],['tech.stonecraft','tech.stonecraft'],['tech.metallurgy'],['tech.ancient_gateway']]){
   const raw=JSON.stringify({format:'project-epoch',schemaVersion:2,savedAt:now,state:{...a,researchedTechIds}});
   expect(decodeSave(raw,gameCatalog)).toMatchObject({ok:false,code:'invalid_state'});
  }
  expect(()=>encodeSave({...a,knownRecipeIds:[]},gameCatalog,now)).toThrow();
  const legacy={...initial,civilization:{currentEra:'ancient' as const,unlockedEraIds:['primitive','ancient'] as const}};
  expect(decodeSave(encodeSave(legacy,gameCatalog,now),gameCatalog)).toMatchObject({ok:true,envelope:{state:legacy}});
 });
});
