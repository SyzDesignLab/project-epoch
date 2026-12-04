import {describe,it,expect} from 'vitest';
import {RAPTOR_SIZE_STANDARD as S,raptorRegistration,raptorWorldSize} from '../src/game/entities/raptorSizeStandard';
import {RAPTOR_ATLAS} from '../src/game/entities/raptorAtlas';
import {RAPTOR_ALERT_ATLAS} from '../src/game/entities/raptorAlertAtlas';
describe('Batch00 immutable source registration',()=>{
 it('preserves exactly the existing alert size and foot coordinate',()=>{
  expect(raptorRegistration('alert')).toEqual({size:68*256/192,footX:.5,footY:248/256});
  expect(RAPTOR_ALERT_ATLAS.worldSize).toBe(S.alertWorld);
  expect(RAPTOR_ATLAS.worldSize).toBe(S.basicWorld);
 });
 it('keeps the packed and articulated tail pixel scale identical despite different padding',()=>{
  expect(raptorWorldSize('combat-packed')).toBe(144);
  expect(raptorWorldSize('tail')).toBe(216);
  expect(raptorWorldSize('tail')/S.tailCanvas).toBe(raptorWorldSize('combat-packed')/S.packedCell);
 });
});
