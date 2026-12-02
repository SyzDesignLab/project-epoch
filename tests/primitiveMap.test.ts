import { describe,it,expect } from 'vitest';
import { generatePrimitiveMap } from '../src/game/maps/primitiveMap';
import { isWalkable, moveWithCollision } from '../src/game/systems/movement';
import { nearestResource } from '../src/game/systems/gathering';
import { startExpedition, collectNode, expeditionLoot,settlementLines } from '../src/game/systems/expedition';
import { startCombat,canHit } from '../src/game/systems/combat';
import { createInitialGameState } from '../src/core/model/gameState';
import { PLAYER_RADIUS } from '../src/game/config/primitiveTerrain';
import { primitiveResources } from '../src/data/resourceNodes';
const d=(a:{x:number;y:number},b:{x:number;y:number})=>Math.hypot(a.x-b.x,a.y-b.y);
describe('seeded primitive maps',()=>{
  it('reproduces the same seed and varies different seeds',()=>{
    expect(generatePrimitiveMap(123)).toEqual(generatePrimitiveMap(123));
    expect(generatePrimitiveMap(123).resources).not.toEqual(generatePrimitiveMap(456).resources);
  });
  it('rejects invalid seeds',()=>{
    for(const seed of [-1,1.5,NaN,Infinity,2**32])expect(()=>generatePrimitiveMap(seed)).toThrow();
  });
  it('keeps paths clear and all ten resource definitions across 256 seeds',()=>{
    for(let seed=0;seed<256;seed++){
      const map=generatePrimitiveMap(seed);
      expect(map.obstacles).toHaveLength(4);
      expect(map.resources).toHaveLength(10);
      expect(map.resources.map(n=>[n.id,n.itemId])).toEqual(primitiveResources.map(n=>[n.id,n.itemId]));
      expect(map.resources.every((n,i)=>Number.isInteger(n.quantity)&&n.quantity>=1&&n.quantity<=primitiveResources[i]!.quantity)).toBe(true);
      expect(isWalkable(map.spawn,map.obstacles)).toBe(true);
      expect(d(map.spawn,map.enemy.spawn)).toBeGreaterThan(map.enemy.detectRange);
      for(const p of [map.enemy.spawn,...map.enemy.patrol,...map.resources])expect(isWalkable(p,map.obstacles)).toBe(true);
      let prev=map.enemy.spawn;
      for(const p of map.enemy.patrol){
        for(let i=0;i<=20;i++)expect(isWalkable({x:prev.x+(p.x-prev.x)*i/20,y:prev.y+(p.y-prev.y)*i/20},map.obstacles)).toBe(true);
        prev=p;
      }
      for(const [i,o] of map.obstacles.entries()){
        expect(Math.min(o.x,960-o.x,o.y,540-o.y)).toBeGreaterThan(o.radius+2*PLAYER_RADIUS);
        for(const other of map.obstacles.slice(i+1))expect(d(o,other)).toBeGreaterThanOrEqual(o.radius+other.radius+2*PLAYER_RADIUS+24);
      }
      for(const [i,n] of map.resources.entries())for(const other of map.resources.slice(i+1))expect(d(n,other)).toBeGreaterThanOrEqual(70);
    }
  });
  it('uses actual generated obstacles for movement and attack',()=>{
    const map=generatePrimitiveMap(8),o=map.obstacles[0]!;
    const a={x:o.x-o.radius-PLAYER_RADIUS-5,y:o.y},b={x:o.x+o.radius+PLAYER_RADIUS+5,y:o.y};
    expect(isWalkable(o,map.obstacles)).toBe(false);
    expect(canHit(a,b,300,map.obstacles)).toBe(false);
    expect(moveWithCollision(a,{x:1,y:0},200,map.obstacles).x).toBeLessThan(o.x);
  });
  it('starts combat from the current map and collects and settles the same generated nodes',()=>{
    const map=generatePrimitiveMap(42),state=createInitialGameState('player.test','旅人');
    expect(startCombat(state.character,map).enemy.position).toEqual(map.enemy.spawn);
    const node=map.resources[0]!;
    let run=startExpedition(state.character.id,map);
    expect(nearestResource(node,[],map.resources,map.obstacles)?.id).toBe(node.id);
    run=collectNode(run,node.id,node);
    expect(expeditionLoot(run)).toEqual([{id:node.itemId,quantity:node.quantity}]);
    expect(settlementLines(run,'withdrawn')[0]?.kept).toBe(node.quantity);
    expect(()=>collectNode(run,node.id,node)).toThrow();
  });
});

it('collects fern shoots in an expedition and preserves normal settlement rules',()=>{
 const map=generatePrimitiveMap(42),state=createInitialGameState('player.test','旅人');
 const fern=map.resources.find(n=>n.itemId==='item.fern_shoot')!;
 const run=collectNode(startExpedition(state.character.id,map),fern.id,fern);
 expect(expeditionLoot(run)).toEqual([{id:'item.fern_shoot',quantity:fern.quantity}]);
 expect(settlementLines(run,'withdrawn')).toEqual([{id:'item.fern_shoot',quantity:fern.quantity,kept:fern.quantity,lost:0}]);
 expect(settlementLines(run,'defeated')).toEqual([{id:'item.fern_shoot',quantity:fern.quantity,kept:Math.floor(fern.quantity/2),lost:Math.ceil(fern.quantity/2)}]);
});
