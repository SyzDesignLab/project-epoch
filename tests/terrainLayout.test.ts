import {describe,it,expect} from 'vitest';
import {terrainLayout} from '../src/game/maps/terrainLayout';
import {WORLD_WIDTH,WORLD_HEIGHT,SPAWN_POINT} from '../src/game/config/dimensions';
describe('Cretaceous ground layout',()=>{
 it('is reproducible but changes with the expedition seed',()=>{
  expect(terrainLayout(123)).toEqual(terrainLayout(123));
  expect(terrainLayout(123)).not.toEqual(terrainLayout(124));
 });
 it('connects both edges through the central spawn and remains in bounds',()=>{
  for(let seed=0;seed<256;seed++){
   const {patches,road}=terrainLayout(seed);
   expect(road[0]?.x).toBe(0);expect(road.at(-1)?.x).toBe(WORLD_WIDTH);
   expect(road[60]?.y).toBe(SPAWN_POINT.y);
   expect(road.every(p=>p.halfWidth>30&&p.y-p.halfWidth>=0&&p.y+p.halfWidth<=WORLD_HEIGHT)).toBe(true);
   expect(patches.every(p=>p.x>=0&&p.x<=WORLD_WIDTH&&p.y>=0&&p.y<=WORLD_HEIGHT)).toBe(true);
  }
 });
});
