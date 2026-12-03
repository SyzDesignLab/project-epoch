import {describe,it,expect} from 'vitest';
import {raptorAlertCellSize} from '../src/game/entities/raptorAlertAtlas';
describe('uploaded alert atlas layout',()=>{
 it('supports square 4 by 4 atlases at original or resized resolution',()=>{
  expect(raptorAlertCellSize(768,768)).toBe(192);
  expect(raptorAlertCellSize(1024,1024)).toBe(256);
  expect(raptorAlertCellSize(2048,2048)).toBe(512);
 });
 it('rejects missing, too small, non-square and indivisible sizes',()=>{
  for(const [w,h] of [[0,0],[512,512],[1024,768],[1023,1023],[NaN,NaN]] as const)expect(raptorAlertCellSize(w,h)).toBeUndefined();
 });
});
