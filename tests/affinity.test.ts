import {describe,it,expect,vi} from 'vitest';
import {createInitialGameState} from '../src/core/model/gameState';
import {gameCatalog} from '../src/data/catalog';
import {findNpc} from '../src/data/npcs';
import {affinityScore,HIDDEN_CHANCE,HIDDEN_PITY} from '../src/core/dialogue/affinity';
import {dialogueView,progressFor} from '../src/core/dialogue/rules';
import {chooseDialogue,restartDialogue} from '../src/core/dialogue/operations';
import {encodeSave,decodeSave} from '../src/core/save/codec';
const merchant=findNpc('npc.merchant')!,wanderer=findNpc('npc.wanderer')!;
const initial=createInitialGameState('player.test','旅人');
const time='2026-01-01T00:00:00.000Z';
const begin=(s:typeof initial,id:string,choice:string)=>chooseDialogue(s,gameCatalog,id,'welcome',choice);
const finish=(s:typeof initial,id:string,node:string,roll:()=>number)=>chooseDialogue(s,gameCatalog,id,node,node+'_end',roll);
const restart=(s:typeof initial,id:string)=>restartDialogue(s,gameCatalog,id,'end');
describe('hidden affinity and dialogue',()=>{
 it('does not award affinity or roll for leave or introductory choice',()=>{
  const rng=vi.fn(()=>0);
  const a=chooseDialogue(initial,gameCatalog,merchant.id,'welcome','leave',rng);
  expect(affinityScore(merchant,progressFor(a,merchant))).toBe(0);
  const b=chooseDialogue(restart(a,merchant.id),gameCatalog,merchant.id,'welcome','trade',rng);
  expect(affinityScore(merchant,progressFor(b,merchant))).toBe(0);
  expect(rng).not.toHaveBeenCalled();
  expect(()=>chooseDialogue(initial,gameCatalog,merchant.id,'welcome','secret')).toThrow();
 });
 it('awards unique meaningful choice, rolls once, and prevents repeat farming',()=>{
  const rng=vi.fn(()=>.99);
  const a=finish(begin(initial,merchant.id,'trade'),merchant.id,'trade',rng);
  expect(affinityScore(merchant,progressFor(a,merchant))).toBe(10);
  expect(progressFor(a,merchant).hiddenAttempts).toEqual(['trade_end']);
  const b=finish(begin(restart(a,merchant.id),merchant.id,'trade'),merchant.id,'trade',rng);
  expect(affinityScore(merchant,progressFor(b,merchant))).toBe(10);
  expect(progressFor(b,merchant).hiddenUnlocked).toBeUndefined();
  expect(rng).toHaveBeenCalledTimes(1);
 });
 it('unlocks once at second distinct meaningful attempt even if roll misses',()=>{
  expect(HIDDEN_PITY).toBe(2);
  const a=finish(begin(initial,merchant.id,'trade'),merchant.id,'trade',()=>.99);
  const b=finish(begin({...restart(a,merchant.id),smithingXp:100},merchant.id,'smith'),merchant.id,'smith',()=>.99);
  expect(progressFor(b,merchant)).toMatchObject({hiddenAttempts:['trade_end','smith_end'],hiddenUnlocked:true});
  expect(affinityScore(merchant,progressFor(b,merchant))).toBe(25);
  expect(dialogueView(restart(b,merchant.id),merchant).choices.some(c=>c.id==='secret')).toBe(true);
  expect(dialogueView(b,wanderer).choices.some(c=>c.id==='secret')).toBe(false);
 });
 it('uses probability boundary, saves unlock, reveals only once and no item reward',()=>{
  expect(HIDDEN_CHANCE).toBe(.25);
  const start=begin(initial,wanderer.id,'forest');
  expect(progressFor(finish(start,wanderer.id,'forest',()=>.25),wanderer).hiddenUnlocked).toBeUndefined();
  const a=finish(start,wanderer.id,'forest',()=>.2499);
  expect(progressFor(a,wanderer).hiddenUnlocked).toBe(true);
  const d=decodeSave(encodeSave(a,gameCatalog,time),gameCatalog);
  expect(d.ok).toBe(true);if(!d.ok)throw new Error('save');
  const b=chooseDialogue(restart(d.envelope.state,wanderer.id),gameCatalog,wanderer.id,'welcome','secret');
  expect(progressFor(b,wanderer).nodeId).toBe('secret');
  const c=finish(b,wanderer.id,'secret',()=>{throw new Error('unexpected random');});
  expect(dialogueView(restart(c,wanderer.id),wanderer).choices.some(x=>x.id==='secret')).toBe(false);
  expect(c.inventory).toEqual(initial.inventory);expect(c.currency).toBe(initial.currency);
 });
 it('legacy choice history derives affinity and gets at most one catch-up chance per branch',()=>{
  const old={...initial,npcDialogue:[{npcId:merchant.id,nodeId:'welcome',seenChoices:['trade','trade_end'],completed:1}]};
  expect(affinityScore(merchant,progressFor(old,merchant))).toBe(10);
  const rng=vi.fn(()=>.99);
  const a=finish(begin(old,merchant.id,'trade'),merchant.id,'trade',rng);
  finish(begin(restart(a,merchant.id),merchant.id,'trade'),merchant.id,'trade',rng);
  expect(rng).toHaveBeenCalledTimes(1);
 });
 it('rejects invalid RNG and malformed persisted attempts/unlock',()=>{
  const start=begin(initial,merchant.id,'trade');
  for(const roll of [-1,1,NaN])expect(()=>finish(start,merchant.id,'trade',()=>roll)).toThrow();
  const a=finish(start,merchant.id,'trade',()=>.99);
  const p=progressFor(a,merchant);
  for(const entry of [{...p,hiddenAttempts:['trade']},{...p,hiddenAttempts:['trade_end','trade_end']},{...p,hiddenAttempts:['smith_end']},{...p,hiddenAttempts:[],hiddenUnlocked:true},{...p,nodeId:'secret'},{...p,hiddenUnlocked:false}]){
   expect(decodeSave(JSON.stringify({format:'project-epoch',schemaVersion:2,savedAt:time,state:{...a,npcDialogue:[entry]}}),gameCatalog)).toMatchObject({ok:false,code:'invalid_state'});
  }
 });
});
