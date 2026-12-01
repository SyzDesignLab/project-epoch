import {describe,it,expect} from 'vitest';
import {cameraTarget,followCamera,projectWorld} from '../src/game/systems/camera';
import {VIEW_WIDTH,VIEW_HEIGHT} from '../src/game/config/renderResolution';
describe('follow camera',()=>{
 it('centers the player when there is room and clamps rectangular map edges',()=>{
  expect(cameraTarget({x:480,y:270})).toEqual({x:80,y:45});
  expect(cameraTarget({x:25,y:25})).toEqual({x:0,y:0});
  expect(cameraTarget({x:935,y:515})).toEqual({x:160,y:90});
  expect(cameraTarget({x:1800,y:1800},3600,3600)).toEqual({x:1400,y:1575});
 });
 it('smoothly approaches a moving target without overshoot and stops at the edge',()=>{
  const start={x:80,y:45},target={x:935,y:515};
  const first=followCamera(start,target,16);
  expect(first.x).toBeGreaterThan(80);expect(first.x).toBeLessThan(160);
  let next=first;for(let i=0;i<120;i++)next=followCamera(next,target,16);
  expect(next).toEqual({x:160,y:90});
  expect(followCamera(next,target,16)).toEqual(next);
 });
 it('projects player, moving creature and static resource through the same origin',()=>{
  const origin=cameraTarget({x:480,y:270});
  expect(projectWorld({x:480,y:270},origin)).toEqual({x:VIEW_WIDTH/2,y:VIEW_HEIGHT/2});
  expect(projectWorld({x:600,y:200},origin)).toEqual({x:520,y:155});
  expect(projectWorld({x:600,y:200},{x:100,y:50})).toEqual({x:500,y:150});
 });
});
