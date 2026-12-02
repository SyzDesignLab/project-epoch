import {describe,it,expect} from 'vitest';
import {generateCircularMap,fixedPrimitiveMap} from '../src/game/maps/primitiveMap';
import {expeditionTerrainLayout,patchOutline} from '../src/game/maps/terrainLayout';
import {scannerGeometry,scannerHostiles,scannerHeading} from '../src/game/systems/scannerMap';
import {startCombat} from '../src/game/systems/combat';
import {createInitialGameState} from '../src/core/model/gameState';
describe('scanner map',()=>{
 it('uses the same seed and contours as the actual world',()=>{
  const map=generateCircularMap(42),g=scannerGeometry(map);
  const p=expeditionTerrainLayout(42,3600,3600).patches[0]!;
  expect(g.contours[0]?.d).toContain('M'+patchOutline(p)[0]!.x.toFixed(2)+' '+patchOutline(p)[0]!.y.toFixed(2));
  expect(g.bounds).toEqual(map.bounds);expect(g.obstacles).toBe(map.obstacles);
  expect(scannerGeometry(map)).toEqual(g);
  expect(scannerGeometry(generateCircularMap(43)).contours).not.toEqual(g.contours);
  expect(scannerGeometry({...fixedPrimitiveMap,era:'ancient'}).contours).toEqual([]);
 });
 it('shows only live nearby hostiles and preserves north-up heading',()=>{
  const map=generateCircularMap(42),c=startCombat(createInitialGameState('player.test','旅人').character,map);
  const entry=c.population![0]!,p=c.position;
  expect(scannerHostiles(map,{...c,population:[{...entry,state:{...entry.state,position:{x:p.x+100,y:p.y}}}]})).toHaveLength(1);
  expect(scannerHostiles(map,{...c,population:[{...entry,state:{...entry.state,position:{x:p.x+250,y:p.y}}}]})).toHaveLength(0);
  expect(scannerHostiles(map,{...c,population:[{...entry,state:{...entry.state,position:p,health:{...entry.state.health,current:0}}}]})).toHaveLength(0);
  expect(scannerHeading({x:0,y:-1})).toBe(0);expect(scannerHeading({x:1,y:0})).toBe(90);
 });
});
