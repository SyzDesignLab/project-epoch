import {describe,it,expect} from 'vitest';
import {initialEveRenderCadence,stepEveRenderCadence} from '../src/game/eve/renderCadence';
function countDraws(dt:number,frames:number){
 let state=initialEveRenderCadence(),count=0;
 for(let i=0;i<frames;i++){
  const next=stepEveRenderCadence(state,dt);state=next.state;if(next.draw)count++;
 }
 return count;
}
describe('EVE visual upload budget',()=>{
 it('limits normal texture refreshes to around 30Hz and keeps animation visible',()=>{
  expect(countDraws(1000/60,60)).toBe(30);
 });
 it('skips at least two intervening scene ticks on slow devices',()=>{
  expect(countDraws(60,60)).toBe(20);
  expect(countDraws(150,30)).toBe(10);
 });
 it('can force the final scan pose without bypassing ordinary cadence',()=>{
  expect(stepEveRenderCadence(initialEveRenderCadence(),1).draw).toBe(false);
  expect(stepEveRenderCadence(initialEveRenderCadence(),1,true).draw).toBe(true);
 });
});
