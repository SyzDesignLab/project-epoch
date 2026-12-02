import {describe,it,expect} from 'vitest';
import {terrainLayout,patchOutline,terrainKindAt,terrainLabelAt,terrainBlendAlpha,type TerrainPatch} from '../src/game/maps/terrainLayout';
import {WORLD_WIDTH,WORLD_HEIGHT} from '../src/game/config/dimensions';
describe('Natural Cretaceous ground layout',()=>{
 it('is reproducible but changes with the expedition seed',()=>{
  expect(terrainLayout(123)).toEqual(terrainLayout(123));
  expect(terrainLayout(123)).not.toEqual(terrainLayout(124));
 });
 it('has no generated roads and keeps dirt patches separated across 256 seeds',()=>{
  for(let seed=0;seed<256;seed++){
   const layout=terrainLayout(seed);
   expect(Object.keys(layout)).toEqual(['patches']);
   const {patches}=layout;
   expect(patches.filter(p=>p.kind!=='dirt')).toHaveLength(12);
   expect(patches.every(p=>p.x>=0&&p.x<=WORLD_WIDTH&&p.y>=0&&p.y<=WORLD_HEIGHT)).toBe(true);
   const dirt=patches.filter(p=>p.kind==='dirt');
   for(const [i,p] of dirt.entries()){
    expect(patchOutline(p)).toHaveLength(48);
    expect(patchOutline(p).every(v=>v.x>10&&v.x<WORLD_WIDTH-10&&v.y>10&&v.y<WORLD_HEIGHT-10)).toBe(true);
    for(const q of dirt.slice(i+1)){
     expect(Math.abs(p.x-q.x)>1.2*(p.radiusX+q.radiusX)+16||Math.abs(p.y-q.y)>1.2*(p.radiusY+q.radiusY)+16).toBe(true);
    }
   }
  }
 });
 it('uses irregular contours rather than rectangular or perfectly elliptical transitions',()=>{
  const p=terrainLayout(42).patches[0]!;
  const outline=patchOutline(p);
  const radii=outline.map(v=>Math.hypot((v.x-p.x)/p.radiusX,(v.y-p.y)/p.radiusY));
  expect(Math.max(...radii)-Math.min(...radii)).toBeGreaterThan(.1);
 });
});

describe('local terrain label',()=>{
 const patch:TerrainPatch={x:200,y:200,radiusX:50,radiusY:35,kind:'moss',phase:0,phase2:0};
 it('reports underlying fern ground and the same topmost region as the renderer',()=>{
  expect(terrainLabelAt({x:0,y:0},[patch])).toBe('蕨林草地');
  expect(terrainLabelAt({x:200,y:200},[patch])).toBe('苔蘚地');
  expect(terrainLabelAt({x:200,y:200},[patch,{...patch,kind:'litter'}])).toBe('林下腐植土');
  expect(terrainLabelAt({x:200,y:200},[patch,{...patch,kind:'dirt'}])).toBe('天然裸土');
  expect(terrainKindAt({x:251,y:239},[patch])).toBe('fern');
 });
});

it('blends ground with deterministic world-space irregular coverage rather than a uniform blur',()=>{
 const patch:TerrainPatch={x:480,y:240,radiusX:90,radiusY:70,kind:'litter',phase:1,phase2:2};
 expect(terrainBlendAlpha(patch,480,240)).toBe(1);
 expect(terrainBlendAlpha(patch,700,240)).toBe(0);
 const samples=Array.from({length:80},(_,i)=>terrainBlendAlpha(patch,480+i-40,310));
 expect(samples.some(v=>v>0&&v<1)).toBe(true);
 expect(new Set(samples).size).toBeGreaterThan(10);
 expect(samples.every(v=>v>=0&&v<=1)).toBe(true);
 expect(terrainBlendAlpha(patch,479.5,280)).toBeCloseTo(terrainBlendAlpha(patch,480.5,280),0);
});
