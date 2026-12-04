import {describe,it,expect} from 'vitest';
import {cleanSourcePixels,isSourceFringe,SOURCE_POSES,CANDIDATE_ANCHOR} from '../src/game/entities/raptorSourceExtraction';
describe('original raptor source candidate extraction',()=>{
 it('removes primary-color contamination, not muted original feather colors',()=>{
  expect(isSourceFringe(255,0,0)).toBe(true);
  expect(isSourceFringe(250,245,2)).toBe(true);
  expect(isSourceFringe(193,170,128)).toBe(false);
  expect(isSourceFringe(110,128,108)).toBe(false);
 });
 it('retains connected original pixels exactly and removes detached debris',()=>{
  const w=5,h=5,data=new Uint8ClampedArray(w*h*4);
  const original=[120,140,110,255];
  for(const p of [6,7,11,12])data.set(original,p*4);
  data.set([255,0,0,255],8*4);data.set([250,245,2,255],13*4);
  data.set([100,100,100,255],24*4);data.set([100,100,100,10],0);
  cleanSourcePixels(data,w,h);
  for(const p of [6,7,11,12])expect(Array.from(data.slice(p*4,p*4+4))).toEqual(original);
  for(const p of [0,8,13,24])expect(Array.from(data.slice(p*4,p*4+4))).toEqual([0,0,0,0]);
 });
 it('keeps exactly five distinct reference poses without claiming all eight directions',()=>{
  expect(SOURCE_POSES.map(p=>p.direction)).toEqual(['N','NE','W','SW','S']);
  expect(CANDIDATE_ANCHOR).toEqual({x:256,y:384});
 });
});
