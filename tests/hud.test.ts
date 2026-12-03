import {autoFillQuickbar,setSessionQuickbarSlot} from '../src/core/hud/preferences';
import {heldQuickbarItem,quickbarIndexFromKey,stepQuickbar} from '../src/core/hud/preferences';
import {describe,it,expect} from 'vitest';
import {createInitialGameState} from '../src/core/model/gameState';
import {gameCatalog} from '../src/data/catalog';
import {assignQuickbar,quickbarSlots,toggleQuestPin,validQuickbar,validQuestPins,QUEST_PIN_LIMIT} from '../src/core/hud/preferences';
import {nearestHudTarget,radarPoint,HUD_MARKER_COLORS} from '../src/game/systems/hud';
import {encodeSave,decodeSave} from '../src/core/save/codec';
import {chooseDialogue} from '../src/core/dialogue/operations';
import {acceptQuest} from '../src/core/quests/operations';
const base=createInitialGameState('player.test','旅人');
const now='2026-01-01T00:00:00.000Z';
describe('HUD preferences',()=>{
 it('provides ten empty shortcuts on legacy saves without creating ownership',()=>{
  expect(quickbarSlots(base)).toEqual(Array(10).fill(null));
  const next=assignQuickbar(base,gameCatalog,9,'item.stone');
  expect(next.inventory).toBe(base.inventory);
  expect(quickbarSlots(next)[9]).toBe('item.stone');
  expect(decodeSave(encodeSave(next,gameCatalog,now),gameCatalog)).toMatchObject({ok:true,envelope:{state:next}});
 });
 it('moves an existing shortcut, clears a slot and rejects invalid positions or IDs',()=>{
  const a=assignQuickbar(base,gameCatalog,0,'item.stone'),b=assignQuickbar(a,gameCatalog,2,'item.stone');
  expect(quickbarSlots(b)[0]).toBe(null);expect(quickbarSlots(b)[2]).toBe('item.stone');
  expect(quickbarSlots(assignQuickbar(b,gameCatalog,2,null))).toEqual(Array(10).fill(null));
  for(const i of [-1,10,1.5])expect(()=>assignQuickbar(base,gameCatalog,i,'item.stone')).toThrow();
  expect(()=>assignQuickbar(base,gameCatalog,0,'item.unknown')).toThrow();
 });
 it('validates persisted shortcut shapes and rejects duplicate definitions',()=>{
  expect(validQuickbar([],gameCatalog)).toBe(false);
  expect(validQuickbar(Array(10).fill('item.stone'),gameCatalog)).toBe(false);
  expect(validQuickbar(Array(10).fill(null),gameCatalog)).toBe(true);
  expect(()=>encodeSave({...base,quickbarIds:['item.unknown']},gameCatalog,now)).toThrow();
 });
 it('pins accepted quests and persists choice; never pins an unavailable quest',()=>{
  expect(QUEST_PIN_LIMIT).toBe(5);
  expect(()=>toggleQuestPin(base,'quest.merchant_supplies')).toThrow();
  let s=chooseDialogue(chooseDialogue(base,gameCatalog,'npc.merchant','welcome','trade'),gameCatalog,'npc.merchant','trade','trade_end',()=>.99);
  s=acceptQuest(s,gameCatalog,'quest.merchant_supplies');
  const next=toggleQuestPin(s,'quest.merchant_supplies');
  expect(next.pinnedQuestIds).toEqual(['quest.merchant_supplies']);
  expect(decodeSave(encodeSave(next,gameCatalog,now),gameCatalog)).toMatchObject({ok:true,envelope:{state:next}});
  expect(toggleQuestPin(next,'quest.merchant_supplies').pinnedQuestIds).toEqual([]);
  expect(validQuestPins(Array(6).fill('quest.merchant_supplies'),s.quests)).toBe(false);
 });
});
describe('HUD proximity and minimap',()=>{
 it('selects the nearest visible creature and uses a smaller NPC range',()=>{
  const p={x:0,y:0};const hostile={id:'e',kind:'hostile' as const,position:{x:120,y:0}};
  const neutral={id:'n',kind:'neutral' as const,position:{x:100,y:0}};
  const npc={id:'p',kind:'npc' as const,position:{x:95,y:0}};
  expect(nearestHudTarget(p,[hostile,neutral,npc])?.id).toBe('n');
  expect(nearestHudTarget(p,[hostile,{...npc,position:{x:89,y:0}}])?.id).toBe('p');
  expect(nearestHudTarget(p,[{...neutral,visible:false},{...hostile,position:{x:161,y:0}}])).toBeUndefined();
 });
 it('projects the local radius with fixed north-up and intended marker colors',()=>{
  const p={x:100,y:100};
  expect(radarPoint(p,p)).toEqual({x:50,y:50});
  expect(radarPoint(p,{x:100,y:-140})).toEqual({x:50,y:6});
  expect(radarPoint(p,{x:340,y:100})).toEqual({x:94,y:50});
  expect(radarPoint(p,{x:341,y:100})).toBeUndefined();
  expect(HUD_MARKER_COLORS).toEqual({hostile:'#ff405d',neutral:'#5ee778',npc:'#b270f3'});
 });
});

describe('quickbar keyboard selection',()=>{
 it('maps 1–0 to ten slots in order and rejects non-digits',()=>{
  expect('1234567890'.split('').map(quickbarIndexFromKey)).toEqual([0,1,2,3,4,5,6,7,8,9]);
  for(const key of ['','10','w','ArrowUp',' ','!','F1'])expect(quickbarIndexFromKey(key)).toBeUndefined();
 });
});

describe('quickbar scrolling and held selection',()=>{
 it('cycles forward and backward through all ten slots without changing ownership',()=>{
  expect(stepQuickbar(0,-1)).toBe(9);
  expect(stepQuickbar(9,1)).toBe(0);
  expect(stepQuickbar(3,120)).toBe(4);
  expect(stepQuickbar(3,-0.5)).toBe(2);
  expect(stepQuickbar(3,0)).toBe(3);
  expect(stepQuickbar(3,NaN)).toBe(3);
 });
 it('holds only a currently owned item and empty/unavailable slots clear the hand',()=>{
  const state=assignQuickbar(base,gameCatalog,2,'item.stone');
  const loot=[{id:'item.stone' as const,quantity:4}];
  expect(heldQuickbarItem(state,2,loot)).toBe('item.stone');
  expect(heldQuickbarItem(state,0,loot)).toBeNull();
  expect(heldQuickbarItem(state,2,[])).toBeNull();
  expect(heldQuickbarItem(state,2,[{id:'item.stone',quantity:0}])).toBeNull();
  expect(heldQuickbarItem(state,10,loot)).toBeNull();
  expect(state.inventory).toBe(base.inventory);
  expect(loot[0]?.quantity).toBe(4);
 });
});

import {creatureHeadAnchor} from '../src/game/systems/hud';
describe('world creature card anchor',()=>{
 it('follows the creature position and accounts for head height',()=>{
  expect(creatureHeadAnchor({x:480,y:270},18)).toEqual({x:60,y:220/800*100});
  expect(creatureHeadAnchor({x:600,y:270},18).x).toBe(75);
  expect(creatureHeadAnchor({x:480,y:300},60).y).toBe(228/800*100);
 });
});

import {hostileLockStyle,LOCK_COLORS,resourceLockTarget,worldLockAnchor} from '../src/game/systems/hud';
import {primitiveResources} from '../src/data/resourceNodes';
describe('target lock presentation',()=>{
 it('maps patrol/return to yellow, combat chase to pink and defeated to hidden',()=>{
  expect(hostileLockStyle('patrol')).toBe('alert');
  expect(hostileLockStyle('return')).toBe('alert');
  expect(hostileLockStyle('chase')).toBe('attack');
  expect(hostileLockStyle('defeated')).toBeUndefined();
  expect(LOCK_COLORS.alert).toBe('#ffe451');expect(LOCK_COLORS.attack).toBe('#ff398d');
 });
 it('shares real gather eligibility, never marks a depleted resource, and limits gray hint distance',()=>{
  const node=primitiveResources[0]!,p={x:node.x,y:node.y};
  expect(resourceLockTarget(p,[node],[],node,true)).toEqual({node,style:'gather'});
  expect(resourceLockTarget(p,[node],[],node,false)).toEqual({node,style:'unavailable'});
  expect(resourceLockTarget({x:p.x+90,y:p.y},[node],[],undefined,false)).toEqual({node,style:'unavailable'});
  expect(resourceLockTarget({x:p.x+106,y:p.y},[node],[],undefined,false)).toBeUndefined();
  expect(resourceLockTarget(p,[node],[node.id],node,true)).toBeUndefined();
 });
 it('centers and sizes the overlay in world coordinates',()=>{
  expect(worldLockAnchor({x:480,y:270},96)).toEqual({x:60,y:33.75,size:12});
 });
});

import {enemyFramePosition,resourceInfoAnchor,enemyOverlayVisible} from '../src/game/systems/hud';
import {startCombat} from '../src/game/systems/combat';
import {fixedPrimitiveMap} from '../src/game/maps/primitiveMap';
describe('frame-synchronous target overlays',()=>{
 it('projects fractional per-frame positions without rounding or a timer',()=>{
  expect(enemyFramePosition({x:480,y:270},{x:80,y:45})).toEqual({x:'50cqw',y:'28.125cqw'});
  expect(enemyFramePosition({x:480.5,y:270})).not.toEqual(enemyFramePosition({x:480,y:270}));
 });
 it('detects exact range transitions and hides dead targets',()=>{
  const s=startCombat(base.character,fixedPrimitiveMap);
  const near={...s,position:{x:100,y:100},enemy:{...s.enemy,position:{x:260,y:100}}};
  expect(enemyOverlayVisible(near)).toBe(true);
  expect(enemyOverlayVisible({...near,position:{x:99.9,y:100}})).toBe(false);
  expect(enemyOverlayVisible({...near,enemy:{...near.enemy,mode:'defeated'}})).toBe(false);
 });
 it('chooses an inward side relative to camera and keeps the world anchor for live CSS projection',()=>{
  expect(resourceInfoAnchor({x:100,y:0})).toEqual({side:'right',x:18,y:0});
  expect(resourceInfoAnchor({x:860,y:540})).toEqual({side:'left',x:102,y:67.5});
  expect(resourceInfoAnchor({x:450,y:250},{x:100,y:0}).side).toBe('right');
 });
});

describe('automatic expedition quickbar allocation',()=>{
 it('fills first null slots without replacing preferences or duplicating a definition',()=>{
  const initial=quickbarSlots(assignQuickbar(base,gameCatalog,1,'item.stone'));
  const next=autoFillQuickbar(initial,['item.wood','item.stone','item.bone','item.wood']);
  expect(next.slice(0,4)).toEqual(['item.wood','item.stone','item.bone',null]);
  expect(initial.slice(0,3)).toEqual([null,'item.stone',null]);
  expect(base.inventory).toEqual([]);
 });
 it('does not replace a full bar and preserves manual move/clear semantics',()=>{
  const full=[...gameCatalog.items.values()].slice(0,10).map(item=>item.id);
  expect(autoFillQuickbar(full,['item.fern_shoot'])).toEqual(full);
  const next=autoFillQuickbar(quickbarSlots(base),['item.stone']);
  expect(setSessionQuickbarSlot(next,2,'item.stone').slice(0,3)).toEqual([null,null,'item.stone']);
  expect(setSessionQuickbarSlot(next,0,null)).toEqual(quickbarSlots(base));
 });
});


import {resourceCardVisible} from '../src/game/systems/hud';
describe('hostile scan card priority',()=>{
 it('hides resource details for living nearby enemies in every mode and restores them outside range or on death',()=>{
  const s=startCombat(base.character,fixedPrimitiveMap);
  const near={...s,position:{x:100,y:100},enemy:{...s.enemy,position:{x:260,y:100}}};
  for(const mode of ['patrol','chase','return'] as const)expect(resourceCardVisible({...near,enemy:{...near.enemy,mode}})).toBe(false);
  expect(resourceCardVisible({...near,position:{x:99,y:100}})).toBe(true);
  expect(resourceCardVisible({...near,enemy:{...near.enemy,mode:'defeated'}})).toBe(true);
  expect(resourceCardVisible({...near,enemy:{...near.enemy,health:{...near.enemy.health,current:0}}})).toBe(true);
 });
});
