import {describe,it,expect} from 'vitest';
import {primitiveEnemy as def} from '../src/data/enemies';
import {spawnEnemy,tickEnemy,enemyPhase,enemyPreparing,ALERT_TOTAL,RAPTOR_ALERT} from '../src/game/systems/enemyAI';
import {raptorAlertFrame} from '../src/game/entities/raptorAlertAtlas';
import {hostileLockStyle} from '../src/game/systems/hud';
import {createInitialGameState} from '../src/core/model/gameState';
import {startCombat,stepCombat,COMBAT} from '../src/game/systems/combat';
import {fixedPrimitiveMap} from '../src/game/maps/primitiveMap';
const p={x:def.spawn.x,y:def.spawn.y+40},far={x:100,y:300};
describe('raptor alert lifecycle',()=>{
 it('stops on detection, raises feathers in order and then threatens before chase',()=>{
  const before=spawnEnemy(def);
  let s=tickEnemy(before,def,p,100,[]);
  expect(s.position).toEqual(before.position);expect(enemyPhase(s)).toBe('alert');
  expect(raptorAlertFrame(s,false,0)).toBe(0);
  const frames:number[]=[];
  for(let i=0;i<ALERT_TOTAL/100;i++){
   frames.push(raptorAlertFrame(s,false,0)!);
   s=tickEnemy(s,def,p,100,[]);
   expect(s.position).toEqual(before.position);
  }
  expect(frames).toEqual([0,1,2,3,4,5,6,7,12,13,12,11]);
  expect(enemyPhase(s)).toBe('attack');expect(raptorAlertFrame(s,false,250)).toBe(9);
  expect(raptorAlertFrame(s,true,250)).toBeUndefined();
  expect(tickEnemy(s,def,p,100,[]).position.y).toBeCloseTo(def.spawn.y+2);
 });
 it('reverses the raised portion on escape and clears combat on death',()=>{
  let s=tickEnemy(spawnEnemy(def),def,p,100,[]);
  for(let i=0;i<4;i++)s=tickEnemy(s,def,p,100,[]);
  const calm=tickEnemy(s,def,far,100,[]);
  expect(enemyPhase(calm)).toBe('calm');expect(calm.calmLeft).toBe(400);
  expect(raptorAlertFrame(calm,false,0)).toBe(3);
  expect(raptorAlertFrame({...calm,calmLeft:100},false,0)).toBe(0);
  const dead=tickEnemy({...s,health:{current:0,max:30}},def,p,100,[]);
  expect(enemyPhase(dead)).toBe('dead');expect(dead.alertLeft).toBe(0);
  expect(raptorAlertFrame(dead,false,0)).toBeUndefined();
 });
 it('shares the yellow alert and existing attack color',()=>{
  expect(hostileLockStyle('chase',true)).toBe('alert');
  expect(hostileLockStyle('chase',false)).toBe('attack');
 });
 it('does not start windup or damage during the new alert stage in either combat path',()=>{
  const character=createInitialGameState('player.test','旅人').character;
  for(const map of [{...fixedPrimitiveMap,obstacles:[]},{...fixedPrimitiveMap,obstacles:[],enemies:[def]}]){
   let s={...startCombat(character,map),position:p};
   for(let i=0;i<=ALERT_TOTAL/100;i++){
    s=stepCombat(s,character,new Set(),new Set(),100,map);
    expect(s.health.current).toBe(character.stats.health);
    expect(s.windupLeft).toBe(0);
   }
   expect(enemyPreparing(s.enemy)).toBe(false);
   s=stepCombat(s,character,new Set(),new Set(),100,map);
   expect(s.windupLeft).toBe(COMBAT.windup);
  }
  expect(RAPTOR_ALERT.calm).toBe(800);
 });
});
