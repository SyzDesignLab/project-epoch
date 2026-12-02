import {describe,it,expect} from 'vitest';
import {scanSample,transferAuthorized} from '../src/core/biosafety/edenEye';
import {startExpedition,settlementLines,settleExpedition} from '../src/game/systems/expedition';
import {gameCatalog} from '../src/data/catalog';
import {createInitialGameState} from '../src/core/model/gameState';
import {emptyMastery} from '../src/core/progression/mastery';
describe('EDEN EYE',()=>{
 it('requires the declared precautions and denies unrecognized or prohibited samples',()=>{
  expect(transferAuthorized('0')).toBe(true);
  expect(transferAuthorized('1')).toBe(false);expect(transferAuthorized('1',{disinfected:true})).toBe(true);
  expect(transferAuthorized('2',{sealed:true})).toBe(true);
  expect(transferAuthorized('3',{specialContainer:true})).toBe(false);expect(transferAuthorized('3',{specialContainer:true,permit:true})).toBe(true);
  expect(transferAuthorized('4',{permit:true})).toBe(false);expect(transferAuthorized('X')).toBe(false);
 });
 it('preserves existing preview material recovery but refuses unclassified items at settlement',()=>{
  expect(scanSample('item.stone').authorized).toBe(true);
  expect(scanSample('item.resin').level).toBe('X');
  const state=createInitialGameState('player.test','旅人');
  const run={...startExpedition(state.character.id),loot:[{id:'item.resin' as const,quantity:3}]};
  expect(settlementLines(run,'withdrawn')).toEqual([{id:'item.resin',quantity:3,kept:0,lost:3,biosafetyBlocked:3}]);
  expect(settleExpedition(state,gameCatalog,run,'withdrawn',emptyMastery).inventory).toEqual([]);
 });
});
