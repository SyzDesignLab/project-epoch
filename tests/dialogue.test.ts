import {describe,it,expect} from 'vitest';
import {createInitialGameState} from '../src/core/model/gameState';
import {gameCatalog} from '../src/data/catalog';
import {npcDefinitions,findNpc,findNode} from '../src/data/npcs';
import {dialogueView,progressFor} from '../src/core/dialogue/rules';
import {chooseDialogue,restartDialogue} from '../src/core/dialogue/operations';
import {claimShopStarter,placeDecoration} from '../src/core/decoration/operations';
import {encodeSave,decodeSave} from '../src/core/save/codec';
import type {ItemInstanceId} from '../src/core/model/ids';
const initial=createInitialGameState('player.test','旅人');
const merchant=findNpc('npc.merchant')!,wanderer=findNpc('npc.wanderer')!;
const time='2026-01-01T00:00:00.000Z';
describe('NPC dialogue',()=>{
 it('has unique NPCs, valid start and branch targets, unique choice IDs and terminal nodes',()=>{
  expect(new Set(npcDefinitions.map(n=>n.id)).size).toBe(npcDefinitions.length);
  for(const npc of npcDefinitions){
   expect(findNode(npc,npc.start)).toBeDefined();
   const choices=Object.values(npc.nodes).flatMap(n=>n.choices);
   expect(new Set(choices.map(c=>c.id)).size).toBe(choices.length);
   for(const choice of choices)expect(findNode(npc,choice.next)).toBeDefined();
   expect(Object.values(npc.nodes).some(n=>!n.choices.length)).toBe(true);
  }
 });
 it('old saves start at welcome without mutating progress',()=>{
  expect(progressFor(initial,merchant)).toEqual({npcId:merchant.id,nodeId:'welcome',seenChoices:[],completed:0});
  expect(decodeSave(encodeSave(initial,gameCatalog,time),gameCatalog)).toMatchObject({ok:true,envelope:{state:initial}});
 });
 it('filters and enforces smithing and era conditions',()=>{
  expect(dialogueView(initial,merchant).choices.map(c=>c.id)).toEqual(['trade','leave']);
  expect(()=>chooseDialogue(initial,gameCatalog,merchant.id,'welcome','smith')).toThrow();
  expect(()=>chooseDialogue(initial,gameCatalog,merchant.id,'welcome','ancient')).toThrow();
  const trained={...initial,smithingXp:100};
  expect(chooseDialogue(trained,gameCatalog,merchant.id,'welcome','smith').npcDialogue?.[0]?.nodeId).toBe('smith');
  const ancient={...initial,civilization:{currentEra:'ancient' as const,unlockedEraIds:['primitive','ancient'] as const}};
  expect(chooseDialogue(ancient,gameCatalog,merchant.id,'welcome','ancient').npcDialogue?.[0]?.nodeId).toBe('ancient');
 });
 it('unlocks shop branch only for placed furniture appeal',()=>{
  let n=0;const got=claimShopStarter(initial,gameCatalog,():ItemInstanceId=>`instance.dialogue_${++n}`);
  expect(dialogueView(got,wanderer).choices.some(c=>c.id==='shop')).toBe(false);
  const placed=placeDecoration(got,gameCatalog,got.inventory[2]!.id,{x:0,y:0,rotation:0});
  expect(dialogueView(placed,wanderer).choices.some(c=>c.id==='shop')).toBe(true);
  expect(chooseDialogue(placed,gameCatalog,wanderer.id,'welcome','shop').npcDialogue?.[0]?.nodeId).toBe('shop');
 });
 it('persists branches independently, resumes after reload, restarts only after terminal',()=>{
  const a=chooseDialogue(initial,gameCatalog,merchant.id,'welcome','trade');
  expect(()=>restartDialogue(a,gameCatalog,merchant.id,'trade')).toThrow();
  const b=chooseDialogue(a,gameCatalog,wanderer.id,'welcome','forest');
  const c=chooseDialogue(b,gameCatalog,merchant.id,'trade','trade_end');
  expect(progressFor(c,merchant)).toMatchObject({nodeId:'end',completed:1,seenChoices:['trade','trade_end']});
  expect(progressFor(c,wanderer).nodeId).toBe('forest');
  expect(decodeSave(encodeSave(c,gameCatalog,time),gameCatalog)).toMatchObject({ok:true,envelope:{state:c}});
  const d=restartDialogue(c,gameCatalog,merchant.id,'end');
  expect(progressFor(d,merchant)).toMatchObject({nodeId:'welcome',completed:1,seenChoices:['trade','trade_end']});
  const e=chooseDialogue(d,gameCatalog,merchant.id,'welcome','trade');
  expect(progressFor(e,merchant).seenChoices).toEqual(['trade','trade_end']);
  expect(e.inventory).toEqual(initial.inventory);expect(e.currency).toBe(initial.currency);
 });
 it('rejects stale, invalid and cross-NPC choices without mutation',()=>{
  const a=chooseDialogue(initial,gameCatalog,merchant.id,'welcome','trade');
  expect(()=>chooseDialogue(a,gameCatalog,merchant.id,'welcome','leave')).toThrow();
  expect(()=>chooseDialogue(a,gameCatalog,merchant.id,'trade','forest')).toThrow();
  expect(()=>chooseDialogue(a,gameCatalog,'npc.missing','welcome','leave')).toThrow();
  expect(progressFor(a,merchant).nodeId).toBe('trade');
 });
 it('rejects malformed imported progress, duplicate NPCs and unknown choices',()=>{
  const a=chooseDialogue(initial,gameCatalog,merchant.id,'welcome','trade');
  const p=a.npcDialogue![0]!;
  for(const npcDialogue of [null,[null],[p,p],[{...p,npcId:'npc.unknown'}],[{...p,nodeId:'constructor'}],[{...p,completed:-1}],[{...p,completed:10001}],[{...p,seenChoices:['trade','trade']}],[{...p,seenChoices:['missing']}]]){
   expect(decodeSave(JSON.stringify({format:'project-epoch',schemaVersion:2,savedAt:time,state:{...a,npcDialogue}}),gameCatalog)).toMatchObject({ok:false,code:'invalid_state'});
  }
 });
});
