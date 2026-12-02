import {primitiveResources} from '../src/data/resourceNodes';
import {describe,it,expect} from 'vitest';
import {generateCircularMap} from '../src/game/maps/primitiveMap';
import {generateEraMap} from '../src/game/maps/eraMap';
import {CRETACEOUS_BOUNDS,toWorldPoint} from '../src/game/config/dimensions';
import {isWalkable,moveWithCollision} from '../src/game/systems/movement';
import {cameraTarget,followCamera} from '../src/game/systems/camera';
import {visibleTerrainChunks,allTerrainChunks} from '../src/game/maps/terrainChunks';
import {expeditionTerrainLayout,terrainLabelAt} from '../src/game/maps/terrainLayout';
import {nearestResource} from '../src/game/systems/gathering';
import {startExpedition,collectNode,expeditionLoot} from '../src/game/systems/expedition';
import {startCombat,stepCombat,canHit} from '../src/game/systems/combat';
import {createInitialGameState} from '../src/core/model/gameState';
describe('circular Cretaceous expedition',()=>{
 it('deterministically generates accessible nodes, unique IDs and safe spawns across 64 seeds',()=>{
  expect(generateCircularMap(42)).toEqual(generateCircularMap(42));
  expect(generateCircularMap(42)).not.toEqual(generateCircularMap(43));
  for(let seed=0;seed<64;seed++){
   const map=generateCircularMap(seed);
   expect(map.bounds).toEqual(CRETACEOUS_BOUNDS);
   expect(map.obstacles).toHaveLength(52);expect(map.resources).toHaveLength(60);
   expect(map.resources.every((n,i)=>Number.isInteger(n.quantity)&&n.quantity>=1&&n.quantity<=primitiveResources[i%primitiveResources.length]!.quantity)).toBe(true);
   expect(new Set(map.resources.map(n=>n.id)).size).toBe(60);
   for(const p of [map.spawn,map.enemy.spawn,...map.enemy.patrol,...map.resources])expect(isWalkable(p,map.obstacles,map.bounds)).toBe(true);
   expect(Math.hypot(map.enemy.spawn.x-map.spawn.x,map.enemy.spawn.y-map.spawn.y)).toBeGreaterThan(map.enemy.leashRange);
   expect(map.obstacles.every(o=>Math.hypot(o.x-1800,o.y-1800)+o.radius<1800)).toBe(true);
  }
  expect(generateEraMap('ancient',42).bounds).toBeUndefined();
 });
 it('allows moving beyond the old rectangle but blocks every circular edge even when dodging',()=>{
  const bounds=CRETACEOUS_BOUNDS;
  expect(isWalkable({x:1800,y:1800},[],bounds)).toBe(true);
  expect(isWalkable({x:40,y:40},[],bounds)).toBe(false);
  for(const angle of [0,Math.PI/4,Math.PI/2,Math.PI,3*Math.PI/2]){
   const v={x:Math.cos(angle),y:Math.sin(angle)},p={x:1800+v.x*1750,y:1800+v.y*1750};
   const next=moveWithCollision(p,v,600,[],bounds);
   expect(isWalkable(next,[],bounds)).toBe(true);
   expect(Math.hypot(next.x-1800,next.y-1800)).toBeLessThanOrEqual(1775);
  }
  const map=generateCircularMap(8),character=createInitialGameState('player.test','旅人').character;
  const start=startCombat(character,map),next=stepCombat(start,character,new Set(['right']),new Set(),100,map);
  expect(next.position.x).toBeGreaterThan(start.position.x);
  expect(canHit({x:1800,y:1800},{x:1830,y:1800},65,[],bounds)).toBe(true);
 });
 it('collects and counts actual resources outside the old world without duplication',()=>{
  const map=generateCircularMap(42),node=map.resources.find(n=>n.x>960&&n.y>540)!;
  expect(nearestResource(node,[],map.resources,map.obstacles,map.bounds)?.id).toBe(node.id);
  const run=collectNode(startExpedition('player.test',map),node.id,node);
  expect(expeditionLoot(run)).toEqual([{id:node.itemId,quantity:node.quantity}]);
  expect(()=>collectNode(run,node.id,node)).toThrow();
 });
 it('follows the larger world and bounds the terrain working set',()=>{
  const b=CRETACEOUS_BOUNDS,start=cameraTarget({x:1800,y:1800},b.width,b.height);
  expect(start).toEqual({x:1400,y:1575});
  expect(followCamera(start,{x:1850,y:1800},100,b.width,b.height).x).toBeGreaterThan(start.x);
  const initial=visibleTerrainChunks(start,b),edge=visibleTerrainChunks({x:2800,y:3150},b);
  expect(initial.length).toBeLessThanOrEqual(12);
  expect(edge.length).toBeLessThanOrEqual(12);
  expect(edge.every(c=>c.x+c.width<=3600&&c.y+c.height<=3600)).toBe(true);
  expect(edge.map(c=>c.key)).not.toEqual(initial.map(c=>c.key));
  expect(toWorldPoint(3300,3000,b)).toEqual({x:3300,y:3000});
  const terrain=expeditionTerrainLayout(42,b.width,b.height);
  expect(terrain).toEqual(expeditionTerrainLayout(42,b.width,b.height));
  expect(terrain.patches.some(p=>p.x>960&&p.y>540)).toBe(true);
  expect(terrainLabelAt({x:1800,y:1800},terrain.patches)).toBeTruthy();
 });
});

it('enumerates all circular tiles once, including every camera-reachable ground tile',()=>{
 const bounds=CRETACEOUS_BOUNDS,tiles=allTerrainChunks(bounds),keys=new Set(tiles.map(t=>t.key));
 expect(tiles.length).toBeGreaterThan(40);expect(tiles.length).toBeLessThanOrEqual(64);
 expect(keys.size).toBe(tiles.length);
 for(let y=0;y<3600;y+=120)for(let x=0;x<3600;x+=120){
  if(Math.hypot(x-1800,y-1800)>1800)continue;
  expect(tiles.some(t=>x>=t.x&&x<t.x+t.width&&y>=t.y&&y<t.y+t.height)).toBe(true);
 }
});
