import {describe,it,expect} from 'vitest';
import {safeCardPosition,overlaps} from '../src/game/systems/hudSafePlacement';
describe('world card safe placement',()=>{
 const view={x:0,y:0,width:800,height:450},size={width:240,height:125};
 it('uses above-anchor position when clear',()=>expect(safeCardPosition(view,size,{x:400,y:250},[])).toEqual({x:280,y:121}));
 it('avoids player stats, enemy health, quickbar, quest and touch controls',()=>{
  const blocked=[{x:0,y:0,width:300,height:160},{x:370,y:165,width:60,height:50},{x:210,y:365,width:370,height:85},{x:640,y:110,width:160,height:130},{x:620,y:265,width:180,height:185}];
  const p=safeCardPosition(view,size,{x:400,y:220},blocked);
  expect(p).toBeDefined();expect(blocked.some(b=>overlaps({...p!,...size},b,4))).toBe(false);
 });
 it('hides instead of shrinking or overlapping when there is no safe room',()=>{
  expect(safeCardPosition(view,size,{x:400,y:200},[view])).toBeUndefined();
  expect(safeCardPosition({x:0,y:0,width:200,height:100},size,{x:100,y:50},[])).toBeUndefined();
 });
});
