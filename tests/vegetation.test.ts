import {describe,it,expect} from 'vitest';
import {generateCircularMap} from '../src/game/maps/primitiveMap';
import {isWalkable} from '../src/game/systems/movement';
import {vegetationLayout,plantPose,restingPose} from '../src/game/systems/vegetation';
describe('independent vegetation',()=>{
 it('is deterministic, walkable and absent from ancient maps',()=>{
  const map=generateCircularMap(42),plants=vegetationLayout(map);
  expect(plants.length).toBeGreaterThan(100);
  expect(plants).toEqual(vegetationLayout(map));
  expect(plants).not.toEqual(vegetationLayout(generateCircularMap(43)));
  expect(plants.every(p=>isWalkable(p,map.obstacles,map.bounds))).toBe(true);
  expect(vegetationLayout({...map,era:'ancient'})).toEqual([]);
 });
 it('bends and compresses on contact, then returns smoothly to rest',()=>{
  const plant={id:0,x:100,y:100,size:30,phase:0,kind:'fern' as const};
  const contact=plantPose(plant,restingPose,plant,{x:1,y:0},0,100);
  expect(contact.bend).toBeGreaterThan(.2);expect(contact.squash).toBeLessThan(.9);
  const release=plantPose(plant,contact,{x:200,y:200},{x:1,y:0},0,100);
  expect(release.bend).toBeLessThan(contact.bend);expect(release.squash).toBeGreaterThan(contact.squash);
 });
});
