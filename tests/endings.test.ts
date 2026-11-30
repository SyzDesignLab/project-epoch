import {describe,it,expect} from 'vitest';
import {createInitialGameState} from '../src/core/model/gameState';
import type {GameState} from '../src/core/model/gameState';
import {gameCatalog} from '../src/data/catalog';
import {chapterEndings,findEnding} from '../src/data/endings';
import {endingView} from '../src/core/endings/rules';
import {chooseChapterEnding} from '../src/core/endings/operations';
import {travelToEra} from '../src/core/civilization/operations';
import {encodeSave,decodeSave} from '../src/core/save/codec';
import {chooseDialogue,restartDialogue} from '../src/core/dialogue/operations';
import {acceptQuest,claimQuest} from '../src/core/quests/operations';
import {addItems} from '../src/core/inventory/operations';
const base=createInitialGameState('player.test','旅人');
const ancient:GameState={...base,civilization:{currentEra:'ancient',unlockedEraIds:['primitive','ancient']}};
const now='2026-01-01T00:00:00.000Z';
const choose=(s:GameState,id:'pioneer'|'merchant'|'echo')=>chooseChapterEnding(s,gameCatalog,id);
function withMerchant(){
 let n=0;const ids=():`instance.${string}`=>`instance.ending_${++n}`;
 let s=chooseDialogue(chooseDialogue(ancient,gameCatalog,'npc.merchant','welcome','trade'),gameCatalog,'npc.merchant','trade','trade_end',()=>.99);
 s=acceptQuest(s,gameCatalog,'quest.merchant_supplies');
 s=addItems(s,gameCatalog,{definitionId:'item.stone',quantity:5,rarity:'common',effects:[]},ids);
 s=addItems(s,gameCatalog,{definitionId:'item.stone_blade',quantity:1,rarity:'common',craftedBy:base.character.id,effects:[]},ids);
 return claimQuest(s,gameCatalog,'quest.merchant_supplies',ids);
}
function withEcho(){
 let n=0;const ids=():`instance.${string}`=>`instance.echo_${++n}`;
 let s=chooseDialogue(chooseDialogue(ancient,gameCatalog,'npc.wanderer','welcome','forest'),gameCatalog,'npc.wanderer','forest','forest_end',()=>0);
 s=restartDialogue(s,gameCatalog,'npc.wanderer','end');
 s=chooseDialogue(chooseDialogue(s,gameCatalog,'npc.wanderer','welcome','secret'),gameCatalog,'npc.wanderer','secret','secret_end');
 s=acceptQuest(s,gameCatalog,'quest.wanderer_echo');
 s=addItems(s,gameCatalog,{definitionId:'item.bone',quantity:2,rarity:'common',effects:[]},ids);
 return claimQuest(s,gameCatalog,'quest.wanderer_echo',ids);
}
describe('chapter endings',()=>{
 it('provides three unique routes and hides the secret until its quest is claimed',()=>{
  expect(new Set(chapterEndings.map(e=>e.id)).size).toBe(3);
  expect(endingView(ancient,findEnding('echo')!).visible).toBe(false);
  expect(endingView(withEcho(),findEnding('echo')!).visible).toBe(true);
 });
 it('requires the active ancient era, not merely unlocked qualification',()=>{
  expect(()=>choose(base,'pioneer')).toThrow();
  expect(()=>choose(travelToEra(ancient,gameCatalog,'primitive'),'pioneer')).toThrow();
  expect(choose(ancient,'pioneer').chapterOneEndingId).toBe('pioneer');
 });
 it('requires claimed quest for merchant and hidden routes',()=>{
  expect(()=>choose(ancient,'merchant')).toThrow();
  expect(()=>choose(ancient,'echo')).toThrow();
  expect(choose(withMerchant(),'merchant').chapterOneEndingId).toBe('merchant');
  expect(choose(withEcho(),'echo').chapterOneEndingId).toBe('echo');
 });
 it('changes only ending, rejects repeats and preserves ending on travel',()=>{
  const s=withMerchant(),next=choose(s,'merchant');
  expect(next).toEqual({...s,chapterOneEndingId:'merchant'});
  expect(()=>choose(next,'merchant')).toThrow();
  expect(()=>choose(next,'pioneer')).toThrow();
  const back=travelToEra(next,gameCatalog,'primitive');
  expect(decodeSave(encodeSave(back,gameCatalog,now),gameCatalog)).toMatchObject({ok:true,envelope:{state:back}});
 });
 it('accepts legacy saves without ending and rejects malformed or unmet ending history',()=>{
  expect(decodeSave(encodeSave(base,gameCatalog,now),gameCatalog)).toMatchObject({ok:true,envelope:{state:base}});
  for(const [s,id] of [[ancient,'unknown'],[ancient,null],[base,'pioneer'],[ancient,'merchant'],[ancient,'echo']] as const){
   const raw=JSON.stringify({format:'project-epoch',schemaVersion:2,savedAt:now,state:{...s,chapterOneEndingId:id}});
   expect(decodeSave(raw,gameCatalog)).toMatchObject({ok:false,code:'invalid_state'});
  }
 });
});
