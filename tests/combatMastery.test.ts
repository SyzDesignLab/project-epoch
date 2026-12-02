import { describe, expect, it } from 'vitest';
import { createInitialGameState } from '../src/core/model/gameState';
import { emptyMastery, trainMastery, earnPractice, mergeMasteryPractice, validMasteryPractice, effectiveStats, mergeMastery, validMastery, effectiveDodge } from '../src/core/progression/mastery';
import { startCombat, stepCombat, canHit, selectAttackTarget, COMBAT, type CombatAction } from '../src/game/systems/combat';
import type { Direction } from '../src/game/systems/movement';
import { encodeSave, decodeSave } from '../src/core/save/codec';
import { gameCatalog } from '../src/data/catalog';

const initial = createInitialGameState('player.test','旅人');
const character = initial.character;
const none = new Set<Direction>();
const actions = (...a: CombatAction[]) => new Set(a);
const start = () => { const s = startCombat(character); return { ...s, position: { x:575,y:120 }, enemy: { ...s.enemy, mode:'chase' as const } }; };
describe('bounded mastery',()=>{
  it('limits each skill and computes the designed caps',()=>{
    const m = { running:100, attackSpeed:100, attackPower:100, dodge:100 };
    expect(trainMastery(m,'running',50)).toEqual(m);
    expect(effectiveStats(5,m)).toEqual({ speed:112.5, attackInterval:520, attack:7 });
    expect(effectiveStats(5,emptyMastery)).toEqual({ speed:90, attackInterval:650, attack:5 });
  });
  it('bounds dodge cooldown and distance',()=>{
    const max = trainMastery(emptyMastery,'dodge',200);
    expect(max.dodge).toBe(100);
    expect(effectiveDodge(max).cooldown).toBe(1200);
    expect(effectiveDodge(max).speed*0.2).toBeCloseTo(93.5);
  });
  it('migrates older three-skill saves without losing points',()=>{
    const old = {...initial,character:{...character,mastery:{running:12,attackSpeed:5,attackPower:8}}};
    const raw = JSON.stringify({format:'project-epoch',schemaVersion:2,savedAt:'2026-01-01T00:00:00.000Z',state:old});
    expect(decodeSave(raw,gameCatalog)).toMatchObject({ok:true,envelope:{state:{character:{mastery:{...old.character.mastery,dodge:0}}}}});
    expect(validMastery({...emptyMastery,dodge:101})).toBe(false);
  });
  it('rejects invalid values and preserves other skills',()=>{
    expect(validMastery({ ...emptyMastery,running:101 })).toBe(false);
    expect(validMastery({ ...emptyMastery,running:1.5 })).toBe(false);
    expect(trainMastery(emptyMastery,'running',3)).toEqual({ ...emptyMastery,running:3 });
    expect(()=>trainMastery(emptyMastery,'running',-1)).toThrow();
  });
  it('checkpoints absolute progress without duplicate gains',()=>{
    const earned={ ...emptyMastery,running:10 };
    expect(mergeMastery(earned,earned)).toEqual(earned);
    expect(mergeMastery(earned,{...emptyMastery,attackPower:3})).toEqual({...earned,attackPower:3});
  });
  it('round trips optional mastery and rejects excessive points',()=>{
    const state={...initial,character:{...character,mastery:{...emptyMastery,running:12}}};
    expect(decodeSave(encodeSave(state,gameCatalog,'2026-01-01T00:00:00.000Z'),gameCatalog)).toMatchObject({ok:true,envelope:{state}});
    expect(()=>encodeSave({...state,character:{...character,mastery:{...emptyMastery,running:101}}},gameCatalog,'2026-01-01T00:00:00.000Z')).toThrow();
  });
});
describe('combat preview',()=>{
  it('hits in range, trains skills and respects cooldown',()=>{
    const s=stepCombat(start(),character,none,actions('attack'),16);
    expect(s.enemy.health.current).toBe(26);
    expect(s.mastery.attackSpeed).toBe(0);
    expect(s.mastery.attackPower).toBe(0);
    expect(s.masteryPractice.attackSpeed).toBe(1);
    expect(s.masteryPractice.attackPower).toBe(1);
    expect(stepCombat(s,character,none,actions('attack'),16).enemy.health.current).toBe(26);
  });
  it('misses out of range and grants no skill points',()=>{
    const s=stepCombat(startCombat(character),character,none,actions('attack'),16);
    expect(s.enemy.health.current).toBe(30);
    expect(s.mastery).toEqual(emptyMastery);
  });
  it('does not hit through terrain',()=>expect(canHit({x:60,y:110},{x:190,y:110},150)).toBe(false));
  it('telegraphs before damaging and clamps HP',()=>{
    let s=stepCombat(start(),character,none,actions(),16);
    expect(s.windupLeft).toBe(500);
    for(let i=0;i<5;i++)s=stepCombat(s,character,none,actions(),100);
    expect(s.health.current).toBe(96);
    const dying={...start(),health:{current:1,max:100},windupLeft:1};
    const dead=stepCombat(dying,character,none,actions(),16);
    expect(dead.health.current).toBe(0);
    expect(stepCombat(dead,character,new Set(['right']),actions('attack'),100)).toBe(dead);
  });
  it('dodges with invulnerability and cooldown',()=>{
    const s=stepCombat({...start(),windupLeft:1},character,none,actions('dodge'),16);
    expect(s.health.current).toBe(100);
    expect(s.dodgeWait).toBe(1500);
    expect(s.mastery.dodge).toBe(0);
    expect(s.masteryPractice.dodge).toBe(1);
    expect(s.position.y).toBeGreaterThan(120);
    expect(stepCombat(s,character,none,actions('dodge'),100).dodgeWait).toBe(1400);
  });
  it('does not train empty dodges or normal escapes',()=>{
    expect(stepCombat(startCombat(character),character,none,actions('dodge'),16).mastery.dodge).toBe(0);
    const far = {...start(),position:{x:575,y:170},windupLeft:1};
    expect(stepCombat(far,character,none,actions(),16).mastery.dodge).toBe(0);
  });
  it('does not grant immunity after the dodge expires before impact',()=>{
    const s = {...start(),dodgeLeft:1,dodgeDirection:{x:0,y:1},dodgeOrigin:{x:575,y:120},windupLeft:20};
    const next = stepCombat(s,character,none,actions(),30);
    expect(next.health.current).toBe(96);
    expect(next.mastery.dodge).toBe(0);
  });
  it('trains only actual normal movement, not idle or wall pushing',()=>{
    let s=startCombat(character);
    for(let i=0;i<12;i++)s=stepCombat(s,character,new Set(['right']),actions(),100);
    expect(s.mastery.running).toBe(0);
    expect(s.masteryPractice.running).toBe(1);
    const wall={...s,position:{x:935,y:270},runRemainder:0};
    expect(stepCombat(wall,character,new Set(['right']),actions(),100).mastery.running).toBe(0);
  });
  it('defeats an enemy and stops its attacks',()=>{
    const s=start();
    const next=stepCombat({...s,enemy:{...s.enemy,health:{current:1,max:30}},windupLeft:1},character,none,actions('attack'),16);
    expect(next.enemy.mode).toBe('defeated');
    expect(next.health.current).toBe(100);
    expect(next.mastery.attackPower).toBe(0);
    expect(next.masteryPractice.attackPower).toBe(4);
  });
});

describe('nearest hostile automatic attack target',()=>{
 const point={x:400,y:270},face={x:1,y:0};
 const target=(id:string,x:number,y:number,hostile=true,current=30)=>({id,position:{x,y},hostile,health:{current,max:30}});
 const pick=(targets:ReturnType<typeof target>[])=>selectAttackTarget(point,face,targets,COMBAT.attackRange,[])?.id;
 it('prioritizes a clearly nearer enemy regardless of facing',()=>{
  expect(pick([target('front',450,270),target('back',380,270)])).toBe('back');
 });
 it('prefers facing direction within a crowded five-unit distance tie',()=>{
  const enemies=[target('back',370,270),target('front',434,270),target('side',400,301)];
  expect(pick(enemies)).toBe('front');
  expect(pick([...enemies].reverse())).toBe('front');
  expect(pick([target('back',370,270),target('front',436,270)])).toBe('back');
 });
 it('ignores neutral, dead, distant and obstructed targets',()=>{
  expect(pick([target('neutral',410,270,false),target('dead',420,270,true,0),target('far',470,270)])).toBeUndefined();
  expect(selectAttackTarget(point,face,[target('blocked',455,270)],65,[{x:428,y:270,radius:4}])).toBeUndefined();
 });
 it('resolves identical positions deterministically and leaves empty range empty',()=>{
  expect(pick([target('b',420,270),target('a',420,270)])).toBe('a');
  expect(pick([])).toBeUndefined();
 });
 it('turns toward the chosen enemy on attack without moving the player',()=>{
  const s=start();
  const next=stepCombat(s,character,none,actions('attack'),16);
  expect(next.facing).toEqual({x:0,y:-1});
  expect(next.position).toEqual(s.position);
  expect(next.enemy.health.current).toBe(26);
 });
});

describe('dodge and attack input buffer',()=>{
 it('keeps just one attack during dodge and executes it after dodge, respecting cooldown',()=>{
  let s=stepCombat(start(),character,none,actions('attack','dodge'),16);
  expect(s.pendingAttack).toBe(true);expect(s.dodgeLeft).toBeGreaterThan(0);expect(s.enemy.health.current).toBe(30);
  s=stepCombat(s,character,none,actions('attack'),100);
  s=stepCombat(s,character,none,actions('attack'),100);
  expect(s.dodgeLeft).toBe(0);expect(s.pendingAttack).toBe(true);
  s=stepCombat(s,character,none,actions(),16);
  expect(s.pendingAttack).toBe(false);expect(s.attackWait).toBeGreaterThan(0);
  const wait=s.attackWait;
  s=stepCombat(s,character,none,actions(),16);
  expect(s.attackWait).toBe(wait-16);
 });
 it('does not consume the buffered strike until the existing attack cooldown is ready',()=>{
  let s=stepCombat({...start(),attackWait:350},character,none,actions('attack','dodge'),100);
  s=stepCombat(s,character,none,actions(),100);
  s=stepCombat(s,character,none,actions(),100);
  expect(s.pendingAttack).toBe(true);expect(s.attackWait).toBe(50);
  s=stepCombat(s,character,none,actions(),50);
  expect(s.pendingAttack).toBe(false);expect(s.attackWait).toBeGreaterThan(50);
 });
});

describe('slower persistent mastery practice',()=>{
 it('requires five units and carries the remainder without lowering existing points',()=>{
  const a=earnPractice({...emptyMastery,running:12},emptyMastery,'running',4);
  expect(a.mastery.running).toBe(12);expect(a.practice.running).toBe(4);
  const b=earnPractice(a.mastery,a.practice,'running',2);
  expect(b.mastery.running).toBe(13);expect(b.practice.running).toBe(1);
  expect(mergeMasteryPractice(a.mastery,a.practice,b.mastery,b.practice).running).toBe(1);
  expect(mergeMasteryPractice(b.mastery,b.practice,b.mastery,b.practice).running).toBe(1);
  expect(earnPractice({...emptyMastery,dodge:99},{...emptyMastery,dodge:4},'dodge',3).practice.dodge).toBe(0);
 });
 it('round trips partial practice and rejects invalid remainder',()=>{
  const state={...initial,character:{...character,masteryPractice:{...emptyMastery,dodge:4}}};
  expect(decodeSave(encodeSave(state,gameCatalog,'2026-01-01T00:00:00.000Z'),gameCatalog)).toMatchObject({ok:true,envelope:{state}});
  expect(validMasteryPractice({...emptyMastery,dodge:5})).toBe(false);
  expect(startCombat(state.character).masteryPractice.dodge).toBe(4);
 });
});
