import {describe,it,expect} from 'vitest';
import {generateCircularMap} from '../src/game/maps/primitiveMap';
import {POPULATION,populationEntry,respawnDelay,respawnPopulation} from '../src/game/systems/population';
import {isWalkable} from '../src/game/systems/movement';
import {startCombat,stepCombat} from '../src/game/systems/combat';
import {createInitialGameState} from '../src/core/model/gameState';
import {startExpedition,recordPopulationVictories,expeditionLoot} from '../src/game/systems/expedition';
import {occlusionAlpha} from '../src/game/systems/occlusion';
const character=createInitialGameState('player.test','旅人').character;
const distance=(a:{x:number;y:number},b:{x:number;y:number})=>Math.hypot(a.x-b.x,a.y-b.y);
describe('circular enemy population',()=>{
 it('creates separated, walkable territories with a safe arrival area',()=>{
  for(let seed=0;seed<64;seed++){
   const map=generateCircularMap(seed),enemies=map.enemies!;
   expect(enemies.length).toBeGreaterThanOrEqual(12);expect(enemies.length).toBeLessThanOrEqual(16);
   expect(new Set(enemies.map(e=>e.id)).size).toBe(enemies.length);
   enemies.forEach((e,i)=>{
    expect(distance(e.spawn,map.spawn)).toBeGreaterThanOrEqual(300);
    expect([e.spawn,...e.patrol].every(p=>isWalkable(p,map.obstacles,map.bounds))).toBe(true);
    expect(enemies.slice(0,i).every(other=>distance(other.spawn,e.spawn)>=440)).toBe(true);
   });
  }
 });
 it('waits for the respawn delay and relocates a full-health enemy away from players and other territories',()=>{
  const map=generateCircularMap(42),entry=populationEntry(map.enemy);
  const delay=respawnDelay(map.seed,map.enemy.id,0);
  expect(delay).toBeGreaterThanOrEqual(120000);expect(delay).toBeLessThanOrEqual(180000);
  const dead={...entry,state:{...entry.state,mode:'defeated' as const,health:{...entry.state.health,current:0}},respawn:delay};
  const occupied=map.enemies!.slice(1).map(e=>e.spawn);
  const waiting=respawnPopulation(dead,map,map.spawn,occupied,delay-1);
  expect(waiting.state.health.current).toBe(0);
  const born=respawnPopulation(waiting,map,map.spawn,occupied,1);
  expect(born.generation).toBe(1);
  expect(born.state.health.current).toBe(map.enemy.maxHealth);
  expect(distance(born.state.position,map.spawn)).toBeGreaterThanOrEqual(POPULATION.playerClearance);
  expect(occupied.every(p=>distance(p,born.state.position)>=POPULATION.spacing)).toBe(true);
 });
 it('attacks the nearest living enemy and counts each kill once',()=>{
  const original=generateCircularMap(42),p=original.spawn;
  const enemy={...original.enemy,spawn:{x:p.x+30,y:p.y},patrol:[{x:p.x+30,y:p.y}],maxHealth:1};
  const other={...enemy,id:'enemy.other',spawn:{x:p.x-50,y:p.y},patrol:[{x:p.x-50,y:p.y}]};
  const map={...original,obstacles:[],enemy,enemies:[other,enemy]};
  const first=startCombat(character,map);
  const next=stepCombat(first,character,new Set(),new Set(['attack']),16,map);
  expect(next.killCount).toBe(1);expect(next.population?.[1]?.state.health.current).toBe(0);
  expect(next.population?.[0]?.state.health.current).toBe(1);
  const repeat=stepCombat(next,character,new Set(),new Set(['attack']),16,map);
  expect(repeat.killCount).toBe(1);
  const run=recordPopulationVictories(startExpedition(character.id,map),2);
  expect(recordPopulationVictories(run,2)).toBe(run);
  expect(expeditionLoot(run)).toEqual([{id:'item.dinosaur_meat',quantity:8},{id:'item.bone',quantity:4}]);
 });
 it('fades foreground artwork only; rock collision remains solid',()=>{
  const rock={x:500,y:500,radius:45},box={x:455,y:435,width:90,height:100};
  expect(occlusionAlpha({x:500,y:438},535,box)).toBe(.28);
  expect(occlusionAlpha({x:500,y:560},535,box)).toBe(1);
  expect(occlusionAlpha({x:650,y:438},535,box)).toBe(1);
  expect(isWalkable({x:500,y:480},[rock])).toBe(false);
 });
});
