import {describe,it,expect} from 'vitest';
import {lowerBodyMetric,matchedCombatWorldSize,medianBodyMetric} from '../src/game/entities/raptorBodyScale';
describe('alert-calibrated battle scale',()=>{
 it('ignores padding and measures a uniformly enlarged painted figure',()=>{
  const make=(size:number,offset:number,w:number,h:number)=>{
   const d=new Uint8ClampedArray(size*size*4);
   for(let y=offset;y<offset+h;y++)for(let x=offset;x<offset+w;x++)d[(y*size+x)*4+3]=255;
   return lowerBodyMetric(d,size,size);
  };
  const a=make(100,10,20,40),padded=make(200,40,20,40),b=make(200,10,40,80);
  expect(a).toBe(padded);expect(b/a).toBeCloseTo(2,1);
  expect(matchedCombatWorldSize([a],100,80,[b],200)).toBeCloseTo(80,0);
 });
 it('uses a median rather than letting one elongated pose determine the scale',()=>{
  expect(medianBodyMetric([10,11,9,100])).toBe(10.5);
  expect(matchedCombatWorldSize([10,10,10],256,90,[0],640)).toBeUndefined();
 });
});
