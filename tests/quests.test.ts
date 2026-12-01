import {describe,it,expect} from 'vitest';
import {createInitialGameState} from '../src/core/model/gameState';
import {gameCatalog} from '../src/data/catalog';
import {findQuest,questDefinitions} from '../src/data/quests';
import {findNpc,findNode} from '../src/data/npcs';
import {questView} from '../src/core/quests/rules';
import {acceptQuest,claimQuest} from '../src/core/quests/operations';
import {chooseDialogue,restartDialogue} from '../src/core/dialogue/operations';
import {addItems,removeItems} from '../src/core/inventory/operations';
import {craftItems} from '../src/core/crafting/operations';
import {learnRecipe,claimPreviewBlueprint,grantBlueprint} from '../src/core/recipes/operations';
import {previewBlueprintIds} from '../src/data/previewBlueprints';
import {codexEntries} from '../src/core/codex/entries';
import {encodeSave,decodeSave} from '../src/core/save/codec';
import type {ItemInstanceId} from '../src/core/model/ids';
const initial=createInitialGameState('player.test','旅人');
const merchant=findQuest('quest.merchant_supplies')!,hidden=findQuest('quest.wanderer_echo')!;
const time='2026-01-01T00:00:00.000Z';
function ids(){let i=0;return ():ItemInstanceId=>`instance.quest_${++i}`;}
function normal(){return chooseDialogue(chooseDialogue(initial,gameCatalog,merchant.npcId,'welcome','trade'),gameCatalog,merchant.npcId,'trade','trade_end',()=>.99);}
function secret(){
 let s=chooseDialogue(initial,gameCatalog,hidden.npcId,'welcome','forest');
 s=chooseDialogue(s,gameCatalog,hidden.npcId,'forest','forest_end',()=>0);
 s=restartDialogue(s,gameCatalog,hidden.npcId,'end');
 s=chooseDialogue(s,gameCatalog,hidden.npcId,'welcome','secret');
 return chooseDialogue(s,gameCatalog,hidden.npcId,'secret','secret_end');
}
describe('NPC quests',()=>{
 it('validates authored references and hides locked quests',()=>{
  for(const q of questDefinitions){
   const npc=findNpc(q.npcId)!;
   expect(Object.values(npc.nodes).flatMap(n=>n.choices).some(c=>c.id===q.afterChoice&&findNode(npc,c.next))).toBe(true);
   for(const req of q.requirements)expect(gameCatalog.items.has(req.itemId)).toBe(true);
  }
  expect(questView(initial,merchant).status).toBe('locked');
  expect(questView(initial,hidden).status).toBe('locked');
  expect(()=>acceptQuest(initial,gameCatalog,hidden.id)).toThrow();
  expect(questView(normal(),merchant).status).toBe('available');
 });
 it('accepts once, requires own crafted item, and evaluates current holdings across stacks',()=>{
  const gen=ids();let s=acceptQuest(normal(),gameCatalog,merchant.id);
  expect(()=>acceptQuest(s,gameCatalog,merchant.id)).toThrow();
  s=addItems(s,gameCatalog,{definitionId:'item.stone',quantity:3,rarity:'common',effects:[]},gen);
  s=addItems(s,gameCatalog,{definitionId:'item.stone',quantity:4,rarity:'rare',effects:[]},gen);
  s=addItems(s,gameCatalog,{definitionId:'item.stone_blade',quantity:1,rarity:'common',craftedBy:'player.other',effects:[]},gen);
  expect(questView(s,merchant).ready).toBe(false);
  expect(()=>claimQuest(s,gameCatalog,merchant.id,gen)).toThrow();
  s=addItems({...s,knownRecipeIds:['recipe.stone_blade']},gameCatalog,{definitionId:'item.fiber',quantity:1,rarity:'common',effects:[]},gen);
  for(const definitionId of ['item.wood','item.flint'] as const)s=addItems(s,gameCatalog,{definitionId,quantity:1,rarity:'common',effects:[]},gen);
  s=craftItems(s,gameCatalog,'recipe.stone_blade',1,gen);
  expect(questView(s,merchant).ready).toBe(true);
  expect(questView(removeItems(s,gameCatalog,s.inventory.find(i=>i.definitionId==='item.stone')!.id,1),merchant).ready).toBe(false);
  const next=claimQuest(s,gameCatalog,merchant.id,gen);
  expect(next.currency).toBe(20);
  expect(next.inventory.filter(i=>i.definitionId==='item.stone')).toEqual([]);
  expect(next.inventory.filter(i=>i.definitionId==='item.stone_blade')).toHaveLength(2);
  expect(next.inventory.find(i=>i.definitionId==='item.resin')).toMatchObject({quantity:2,rarity:'uncommon'});
  expect(questView(next,merchant).status).toBe('claimed');
  expect(()=>claimQuest(next,gameCatalog,merchant.id,gen)).toThrow();
  expect(decodeSave(encodeSave(next,gameCatalog,time),gameCatalog)).toMatchObject({ok:true,envelope:{state:next}});
 });
 it('requires completed hidden dialogue, grants epic blueprint through quest policy and learns it',()=>{
  const gen=ids();let s=secret();
  expect(questView(s,hidden).status).toBe('available');
  expect(questView(normal(),hidden).status).toBe('locked');
  s=acceptQuest(s,gameCatalog,hidden.id);
  s=addItems(s,gameCatalog,{definitionId:'item.bone',quantity:2,rarity:'common',effects:[]},gen);
  const got=claimQuest(s,gameCatalog,hidden.id,gen);
  const blueprint=got.inventory.find(i=>i.definitionId==='item.blueprint_bone_blade')!;
  expect(blueprint.rarity).toBe('epic');
  expect(got.currency).toBe(30);
  expect(codexEntries(got,gameCatalog).some(e=>e.category==='blueprint')).toBe(false);
  const learned=learnRecipe(got,gameCatalog,'recipe.bone_blade',blueprint.id);
  expect(codexEntries(learned,gameCatalog).find(e=>e.itemId===blueprint.definitionId)).toBeUndefined();
  expect(codexEntries(learned,gameCatalog).find(e=>e.itemId==='item.bone_blade')).toBeUndefined();
  expect(()=>claimPreviewBlueprint(initial,gameCatalog,'recipe.bone_blade',previewBlueprintIds,gen)).toThrow();
  expect(()=>grantBlueprint(initial,gameCatalog,'recipe.bone_blade','monster',gen)).toThrow();
 });
 it('does not grant duplicate blueprint when already learned',()=>{
  const gen=ids();let s=acceptQuest({...secret(),knownRecipeIds:['recipe.bone_blade']},gameCatalog,hidden.id);
  s=addItems(s,gameCatalog,{definitionId:'item.bone',quantity:2,rarity:'rare',effects:[]},gen);
  const got=claimQuest(s,gameCatalog,hidden.id,gen);
  expect(got.inventory).toEqual([]);expect(got.knownRecipeIds).toEqual(['recipe.bone_blade']);
 });
 it('rejects invalid imported records and accepts old saves',()=>{
  expect(decodeSave(encodeSave(initial,gameCatalog,time),gameCatalog)).toMatchObject({ok:true,envelope:{state:initial}});
  const valid=acceptQuest(normal(),gameCatalog,merchant.id);
  for(const quests of [null,[null],[{id:'quest.unknown',status:'accepted'}],[{id:merchant.id,status:'ready'}],[...valid.quests!,...valid.quests!],[{id:hidden.id,status:'accepted'}]]){
   expect(decodeSave(JSON.stringify({format:'project-epoch',schemaVersion:2,savedAt:time,state:{...valid,quests}}),gameCatalog)).toMatchObject({ok:false,code:'invalid_state'});
  }
 });
 it('leaves original inventory untouched if reward generation or currency validation fails',()=>{
  const gen=ids();let s=acceptQuest(secret(),gameCatalog,hidden.id);
  s=addItems(s,gameCatalog,{definitionId:'item.bone',quantity:2,rarity:'common',effects:[]},gen);
  const before=JSON.stringify(s);
  expect(()=>claimQuest(s,gameCatalog,hidden.id,()=>s.inventory[0]!.id)).toThrow();
  expect(()=>claimQuest({...s,currency:Number.MAX_SAFE_INTEGER},gameCatalog,hidden.id,gen)).toThrow();
  expect(JSON.stringify(s)).toBe(before);
 });
});
