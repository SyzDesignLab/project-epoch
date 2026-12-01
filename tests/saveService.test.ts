import {chooseChapterEnding} from '../src/core/endings/operations';
import { travelToEra } from '../src/core/civilization/operations';
import { describe, expect, it } from 'vitest';
import { createInitialGameState } from '../src/core/model/gameState';
import { encodeSave, SAVE_FORMAT } from '../src/core/save/codec';
import type { SaveRepository } from '../src/core/save/repository';
import { SaveConflictError, SaveService } from '../src/core/save/service';
import { claimPreviewBlueprint, learnRecipe } from '../src/core/recipes/operations';
import { previewBlueprintIds } from '../src/data/previewBlueprints';
import { executeAdvanced } from '../src/core/crafting/advanced';
import { planCraft, craftItems } from '../src/core/crafting/operations';
import {claimShopStarter,placeDecoration,retrieveDecoration} from '../src/core/decoration/operations';
import {researchTechnology} from '../src/core/technology/operations';
import {acceptQuest,claimQuest} from '../src/core/quests/operations';
import {chooseDialogue,restartDialogue} from '../src/core/dialogue/operations';
import { buyNpc,sellNpc } from '../src/core/trade/operations';
import { addItems } from '../src/core/inventory/operations';
import { emptyMastery } from '../src/core/progression/mastery';
import { startExpedition, recordVictory, settleExpedition } from '../src/game/systems/expedition';
import { gameCatalog } from '../src/data/catalog';

class MemoryRepository implements SaveRepository {
  raw: string | null = null;
  failWrites = false;
  async read() { return this.raw; }
  async replace(expected: string | null, next: string | null) {
    if (this.failWrites) throw new Error('quota exceeded');
    if (this.raw !== expected) return false;
    this.raw = next;
    return true;
  }
}
const time = '2026-01-01T00:00:00.000Z';
const state = createInitialGameState('player.test', '旅人');
function setup() {
  const repository = new MemoryRepository();
  return { repository, service: new SaveService(repository, gameCatalog, () => time) };
}

describe('save service', () => {
  it('loads an empty slot without creating a save', async () => {
    const { service, repository } = setup();
    expect(await service.load()).toEqual({ kind: 'empty', raw: null });
    expect(repository.raw).toBeNull();
  });
  it('commits changes and loads the same state in a new service', async () => {
    const { repository, service } = setup();
    const first = await service.commitState(state, await service.load());
    const updated = await service.commitState({ ...state, currency: 12 }, first);
    expect(await new SaveService(repository, gameCatalog).load()).toEqual(updated);
    expect(updated.envelope.state.currency).toBe(12);
  });
  it('prevents stale overwrites across sessions', async () => {
    const { service, repository } = setup();
    const second = new SaveService(repository, gameCatalog);
    const stale = await second.load();
    const saved = await service.commitState(state, await service.load());
    await expect(second.commitState({ ...state, currency: 99 }, stale)).rejects.toBeInstanceOf(SaveConflictError);
    expect(await service.load()).toEqual(saved);
  });
  it('keeps corrupt raw data on load and rejects normal overwrite', async () => {
    const { repository, service } = setup();
    repository.raw = 'broken';
    const slot = await service.load();
    expect(slot).toMatchObject({ kind: 'invalid', raw: 'broken' });
    await expect(service.commitState(state, slot)).rejects.toThrow();
    expect(repository.raw).toBe('broken');
  });
  it('validates import before overwriting', async () => {
    const { service, repository } = setup();
    const slot = await service.commitState(state, await service.load());
    await expect(service.importSave('bad', slot)).rejects.toThrow();
    expect(repository.raw).toBe(slot.raw);
  });
  it('can explicitly restore a valid backup over corrupt data', async () => {
    const { service, repository } = setup();
    repository.raw = 'broken';
    const backup = encodeSave(state, gameCatalog, time);
    const restored = await service.importSave(backup, await service.load());
    expect(await service.load()).toEqual(restored);
  });
  it('reads a legacy envelope without rewriting and saves the current version on commit', async () => {
    const { repository, service } = setup();
    const old = JSON.stringify({ format: SAVE_FORMAT, schemaVersion: 1, savedAt: time, gameState: state });
    repository.raw = old;
    const loaded = await service.load();
    expect(loaded).toMatchObject({ kind: 'valid', migrated: true });
    expect(repository.raw).toBe(old);
    const saved = await service.commitState(state, loaded);
    expect(saved.envelope.schemaVersion).toBe(2);
    expect(saved.raw).not.toBe(old);
  });
  it('does not claim success when writes fail', async () => {
    const { service, repository } = setup();
    const slot = await service.commitState(state, await service.load());
    repository.failWrites = true;
    await expect(service.commitState({ ...state, currency: 2 }, slot)).rejects.toThrow('quota exceeded');
    expect(repository.raw).toBe(slot.raw);
  });
  it('clears a valid slot and permits a fresh character', async () => {
    const { service } = setup();
    const first = await service.commitState(state, await service.load());
    const empty = await service.resetCharacter(first);
    expect(await service.load()).toEqual({ kind: 'empty', raw: null });
    const next = await service.commitState(createInitialGameState('player.new', '新人'), empty);
    expect(next.envelope.state.character.id).toBe('player.new');
    expect(next.envelope.state.inventory).toEqual([]);
  });
  it('does not reset a slot changed by another session', async () => {
    const { service } = setup();
    const first = await service.commitState(state, await service.load());
    const second = await service.commitState({ ...state, currency: 20 }, first);
    await expect(service.resetCharacter(first)).rejects.toBeInstanceOf(SaveConflictError);
    expect(await service.load()).toEqual(second);
  });
  it('preserves the original slot if deletion fails', async () => {
    const { repository, service } = setup();
    const first = await service.commitState(state, await service.load());
    repository.failWrites = true;
    await expect(service.resetCharacter(first)).rejects.toThrow('quota exceeded');
    expect(await service.load()).toEqual(first);
  });
});

describe('expedition atomic persistence',()=>{
  it('does not publish loot or mastery on failed write and rejects stale duplicate submission',async()=>{
    const {service,repository}=setup();
    const first=await service.commitState(state,await service.load());
    const expedition=recordVictory(startExpedition(state.character.id));
    let id=0;
    const result=settleExpedition(first.envelope.state,gameCatalog,expedition,'withdrawn',{...emptyMastery,dodge:5},()=>`instance.reward_${++id}`);
    repository.failWrites=true;
    await expect(service.commitState(result,first)).rejects.toThrow();
    expect(await service.load()).toEqual(first);
    repository.failWrites=false;
    const saved=await service.commitState(result,first);
    await expect(service.commitState(result,first)).rejects.toBeInstanceOf(SaveConflictError);
    expect(await service.load()).toEqual(saved);
    expect(saved.envelope.state.inventory.reduce((sum,item)=>sum+item.quantity,0)).toBe(6);
    expect(saved.envelope.state.character.mastery?.dodge).toBe(5);
  });
});

describe('blueprint atomic persistence',()=>{
  it('keeps blueprint on failed write and prevents stale duplicate learning',async()=>{
    const {service,repository}=setup();
    const id='recipe.stone_axe' as const;
    const first=await service.commitState(claimPreviewBlueprint(state,gameCatalog,id,previewBlueprintIds,()=> 'instance.blueprint'),await service.load());
    const learned=learnRecipe(first.envelope.state,gameCatalog,id,'instance.blueprint');
    repository.failWrites=true;
    await expect(service.commitState(learned,first)).rejects.toThrow();
    expect(await service.load()).toEqual(first);
    repository.failWrites=false;
    const saved=await service.commitState(learned,first);
    await expect(service.commitState(learned,first)).rejects.toBeInstanceOf(SaveConflictError);
    expect(saved.envelope.state.inventory).toEqual([]);
    expect(saved.envelope.state.knownRecipeIds).toEqual([id]);
    expect(await service.load()).toEqual(saved);
  });
});

describe('crafting atomic persistence',()=>{
  it('keeps materials on failed write and prevents stale duplicate commit',async()=>{
    const {service,repository}=setup();
    const stocked=addItems({...state,knownRecipeIds:['recipe.roasted_meat']},gameCatalog,{definitionId:'item.dinosaur_meat',quantity:1,rarity:'common',effects:[]},()=> 'instance.meat');
    const first=await service.commitState(stocked,await service.load());
    const next=craftItems(first.envelope.state,gameCatalog,'recipe.roasted_meat',1,()=> 'instance.roast');
    repository.failWrites=true;
    await expect(service.commitState(next,first)).rejects.toThrow();
    expect(await service.load()).toEqual(first);
    repository.failWrites=false;
    const saved=await service.commitState(next,first);
    await expect(service.commitState(next,first)).rejects.toBeInstanceOf(SaveConflictError);
    expect(await service.load()).toEqual(saved);
    expect(saved.envelope.state.inventory).toMatchObject([{definitionId:'item.roasted_meat',quantity:1,craftedBy:state.character.id}]);
  });
});

describe('advanced crafting persistence',()=>{
 it('does not commit failed experiment material loss on technical failure, rejects stale replay',async()=>{
  const {service,repository}=setup();
  const stocked=addItems({...state,knownRecipeIds:['recipe.roasted_meat']},gameCatalog,{definitionId:'item.dinosaur_meat',quantity:1,rarity:'common',effects:[]},()=> 'instance.meat');
  const first=await service.commitState(stocked,await service.load());
  const result=executeAdvanced(first.envelope.state,gameCatalog,{recipeId:'recipe.roasted_meat',materials:[{instanceId:'instance.meat',quantity:1}]},()=>0);
  repository.failWrites=true;
  await expect(service.commitState(result.state,first)).rejects.toThrow();
  expect(await service.load()).toEqual(first);
  repository.failWrites=false;
  const saved=await service.commitState(result.state,first);
  expect(saved.envelope.state.inventory).toEqual([]);
  await expect(service.commitState(result.state,first)).rejects.toBeInstanceOf(SaveConflictError);
 });
});

describe('smithing atomic persistence',()=>{
 it('does not persist failed trial XP or loss when save fails; stale replay rejected',async()=>{
  const {service,repository}=setup();
  let n=0;const gen=():`instance.${string}`=>`instance.smithsave_${++n}`;
  let s:typeof state={...state,knownRecipeIds:['recipe.stone_axe']};
  for(const ingredient of gameCatalog.recipes.get('recipe.stone_axe')!.ingredients)s=addItems(s,gameCatalog,{...ingredient,rarity:'common',effects:[]},gen);
  const first=await service.commitState(s,await service.load());
  const result=executeAdvanced(first.envelope.state,gameCatalog,{recipeId:'recipe.stone_axe',materials:planCraft(first.envelope.state,gameCatalog,'recipe.stone_axe',1)},()=>.99,gen);
  repository.failWrites=true;
  await expect(service.commitState(result.state,first)).rejects.toThrow();
  expect(await service.load()).toEqual(first);
  repository.failWrites=false;
  const next=await service.commitState(result.state,first);
  expect(next.envelope.state.smithingXp).toBe(3);expect(next.envelope.state.inventory).toEqual([]);
  await expect(service.commitState(result.state,first)).rejects.toBeInstanceOf(SaveConflictError);
 });
});

describe('NPC trade CAS',()=>{
 it('preserves coins and stock on failed purchase; stale purchase and sale rejected',async()=>{
  const {service,repository}=setup();
  const first=await service.commitState({...state,currency:100},await service.load());
  const bought=buyNpc(first.envelope.state,gameCatalog,'item.stone',2,()=> 'instance.trade');
  repository.failWrites=true;
  await expect(service.commitState(bought,first)).rejects.toThrow();
  expect(await service.load()).toEqual(first);
  repository.failWrites=false;
  const saved=await service.commitState(bought,first);
  await expect(service.commitState(bought,first)).rejects.toBeInstanceOf(SaveConflictError);
  const sale=sellNpc(saved.envelope.state,gameCatalog,'instance.trade',1);
  const final=await service.commitState(sale,saved);
  await expect(service.commitState(sale,saved)).rejects.toBeInstanceOf(SaveConflictError);
  // Two stones at 3 coins each, then one sold back at 2.
  expect(saved.envelope.state.currency).toBe(94);
  expect(final.envelope.state.currency).toBe(96);
  expect(final.envelope.state.npcPurchased).toEqual({'item.stone':2});
 });
});

describe('shop decoration CAS',()=>{
 it('commits exclusive ownership and layout atomically; failed or stale edit cannot duplicate items',async()=>{
  const {service,repository}=setup();let n=0;
  const first=await service.commitState(claimShopStarter(state,gameCatalog,()=>`instance.decorcas_${++n}`),await service.load());
  const id=first.envelope.state.inventory[0]!.id;
  const placed=placeDecoration(first.envelope.state,gameCatalog,id,{x:0,y:0,rotation:0});
  repository.failWrites=true;
  await expect(service.commitState(placed,first)).rejects.toThrow();
  expect(await service.load()).toEqual(first);
  repository.failWrites=false;
  const saved=await service.commitState(placed,first);
  await expect(service.commitState(placed,first)).rejects.toBeInstanceOf(SaveConflictError);
  const back=retrieveDecoration(saved.envelope.state,gameCatalog,id);
  const final=await service.commitState(back,saved);
  expect(final.envelope.state.inventory.filter(i=>i.id===id)).toHaveLength(1);
  expect(final.envelope.state.shopLayout).toEqual([]);
  await expect(service.commitState(back,saved)).rejects.toBeInstanceOf(SaveConflictError);
 });
});

describe('NPC dialogue CAS',()=>{
 it('failed save retains prior node and stale choice cannot overwrite committed branch',async()=>{
  const {service,repository}=setup();
  const first=await service.commitState(state,await service.load());
  const next=chooseDialogue(first.envelope.state,gameCatalog,'npc.merchant','welcome','trade');
  repository.failWrites=true;
  await expect(service.commitState(next,first)).rejects.toThrow();
  expect(await service.load()).toEqual(first);
  repository.failWrites=false;
  const saved=await service.commitState(next,first);
  await expect(service.commitState(chooseDialogue(first.envelope.state,gameCatalog,'npc.merchant','welcome','leave'),first)).rejects.toBeInstanceOf(SaveConflictError);
  expect(await service.load()).toEqual(saved);
 });
});

describe('affinity CAS',()=>{
 it('commits hidden roll and choice together; failed and stale writes leave prior state',async()=>{
  const {service,repository}=setup();
  const s=chooseDialogue(state,gameCatalog,'npc.merchant','welcome','trade');
  const first=await service.commitState(s,await service.load());
  const next=chooseDialogue(first.envelope.state,gameCatalog,'npc.merchant','trade','trade_end',()=>0);
  repository.failWrites=true;
  await expect(service.commitState(next,first)).rejects.toThrow();
  expect(await service.load()).toEqual(first);
  repository.failWrites=false;
  const saved=await service.commitState(next,first);
  expect(saved.envelope.state.npcDialogue?.[0]).toMatchObject({hiddenUnlocked:true,hiddenAttempts:['trade_end']});
  await expect(service.commitState(next,first)).rejects.toBeInstanceOf(SaveConflictError);
  const restarted=restartDialogue(saved.envelope.state,gameCatalog,'npc.merchant','end');
  expect(restarted.npcDialogue?.[0]?.hiddenUnlocked).toBe(true);
 });
});

describe('quest reward CAS',()=>{
 it('failed claim does not consume delivery or mark complete; stale replay rejected',async()=>{
  const {service,repository}=setup();
  let n=0;const gen=():`instance.${string}`=>`instance.questcas_${++n}`;
  let s=chooseDialogue(chooseDialogue(state,gameCatalog,'npc.merchant','welcome','trade'),gameCatalog,'npc.merchant','trade','trade_end',()=>.99);
  s=acceptQuest(s,gameCatalog,'quest.merchant_supplies');
  s=addItems(s,gameCatalog,{definitionId:'item.stone',quantity:5,rarity:'common',effects:[]},gen);
  s=addItems(s,gameCatalog,{definitionId:'item.stone_blade',quantity:1,rarity:'common',craftedBy:state.character.id,effects:[]},gen);
  const first=await service.commitState(s,await service.load());
  const next=claimQuest(first.envelope.state,gameCatalog,'quest.merchant_supplies',gen);
  repository.failWrites=true;
  await expect(service.commitState(next,first)).rejects.toThrow();
  expect(await service.load()).toEqual(first);
  repository.failWrites=false;
  const saved=await service.commitState(next,first);
  expect(saved.envelope.state.quests).toEqual([{id:'quest.merchant_supplies',status:'claimed'}]);
  await expect(service.commitState(next,first)).rejects.toBeInstanceOf(SaveConflictError);
  expect(await service.load()).toEqual(saved);
 });
});

describe('technology CAS',()=>{
 it('failed research preserves materials and progress; stale replay cannot deduct again',async()=>{
  const {service,repository}=setup();let n=0;
  const gen=():`instance.${string}`=>`instance.techcas_${++n}`;
  let s={...state,knownRecipeIds:['recipe.stone_blade'] as const} as typeof state;
  s=addItems(s,gameCatalog,{definitionId:'item.stone',quantity:3,rarity:'common',effects:[]},gen);
  s=addItems(s,gameCatalog,{definitionId:'item.wood',quantity:2,rarity:'common',effects:[]},gen);
  const first=await service.commitState(s,await service.load());
  const next=researchTechnology(first.envelope.state,gameCatalog,'tech.stonecraft');
  repository.failWrites=true;
  await expect(service.commitState(next,first)).rejects.toThrow();
  expect(await service.load()).toEqual(first);
  repository.failWrites=false;
  const saved=await service.commitState(next,first);
  expect(saved.envelope.state.researchedTechIds).toEqual(['tech.stonecraft']);
  expect(saved.envelope.state.inventory).toEqual([]);
  await expect(service.commitState(next,first)).rejects.toBeInstanceOf(SaveConflictError);
 });
});

describe('era travel CAS',()=>{
 it('retains old era on failed write and rejects a stale switch',async()=>{
  const {service,repository}=setup();
  const first=await service.commitState({...state,civilization:{currentEra:'primitive',unlockedEraIds:['primitive','ancient']}},await service.load());
  const next=travelToEra(first.envelope.state,gameCatalog,'ancient');
  repository.failWrites=true;
  await expect(service.commitState(next,first)).rejects.toThrow();
  expect(await service.load()).toEqual(first);
  repository.failWrites=false;
  const saved=await service.commitState(next,first);
  expect(saved.envelope.state.civilization.currentEra).toBe('ancient');
  await expect(service.commitState(next,first)).rejects.toBeInstanceOf(SaveConflictError);
  expect(await service.load()).toEqual(saved);
 });
});

describe('chapter ending CAS',()=>{
 it('preserves old progress on failure and rejects a stale second ending',async()=>{
  const {service,repository}=setup();
  const first=await service.commitState({...state,civilization:{currentEra:'ancient',unlockedEraIds:['primitive','ancient']}},await service.load());
  const next=chooseChapterEnding(first.envelope.state,gameCatalog,'pioneer');
  repository.failWrites=true;
  await expect(service.commitState(next,first)).rejects.toThrow();
  expect(await service.load()).toEqual(first);
  repository.failWrites=false;
  const saved=await service.commitState(next,first);
  expect(saved.envelope.state.chapterOneEndingId).toBe('pioneer');
  await expect(service.commitState(next,first)).rejects.toBeInstanceOf(SaveConflictError);
  expect(await service.load()).toEqual(saved);
 });
});
