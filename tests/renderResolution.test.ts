import {describe,it,expect} from 'vitest';
import {WORLD_WIDTH,WORLD_HEIGHT,SPAWN_POINT} from '../src/game/config/dimensions';
import {RENDER_SCALE,RENDER_WIDTH,RENDER_HEIGHT,TEXT_RESOLUTION} from '../src/game/config/renderResolution';
describe('exploration render contract',()=>{
 it('doubles backing buffer without changing world dimensions or aspect ratio',()=>{
  expect([WORLD_WIDTH,WORLD_HEIGHT]).toEqual([960,540]);
  expect([RENDER_WIDTH,RENDER_HEIGHT]).toEqual([1920,1080]);
  expect(RENDER_WIDTH/RENDER_HEIGHT).toBe(WORLD_WIDTH/WORLD_HEIGHT);
  expect(RENDER_SCALE).toBe(2);
  expect(TEXT_RESOLUTION).toBe(2);
  expect(SPAWN_POINT).toEqual({x:480,y:270});
 });
});

import {VIEW_WIDTH,VIEW_HEIGHT,CAMERA_ZOOM} from '../src/game/config/renderResolution';
it('separates the viewport from both world and backing buffer',()=>{
 expect(VIEW_WIDTH).toBeLessThan(WORLD_WIDTH);
 expect(VIEW_HEIGHT).toBeLessThan(WORLD_HEIGHT);
 expect(VIEW_WIDTH*CAMERA_ZOOM).toBe(RENDER_WIDTH);
 expect(VIEW_HEIGHT*CAMERA_ZOOM).toBe(RENDER_HEIGHT);
});
