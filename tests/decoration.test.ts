import {describe,it,expect} from 'vitest';
import {createInitialGameState} from '../src/core/model/gameState';
import {gameCatalog} from '../src/data/catalog';
import {claimShopStarter,placeDecoration,moveDecoration,retrieveDecoration} from '../src/core/decoration/operations';
import {footprint,shopMetrics,validLayout} from '../src/core/decoration/layout';
import {addItems} from '../src/core/inventory/operations';
import {buyNpc,sellNpc} from '../src/core/trade/operations';
import {encodeSave,decodeSave} from '../src/core/save/codec';
import {codexEntries} from '../src/core/codex/entries';
import type {ItemInstanceId} from '../src/core/model/ids';
const initial=createInitialGameState('player.test','旅人');
const time='2026-01-01T00:00:00.000Z';
const ids=()=>{let n=0;return ():ItemInstanceId=>`instance.decor_${++n}`;};
function setup(){const gen=ids();const s=claimShopStarter(initial,gameCatalog,gen);return {s,gen,table:s.inventory[0]!,stool:s.inventory[1]!,plant:s.inventory[2]!};}
describe('player shop decoration',()=>{
 it('old save remains compatible and starter grants three distinct items only once',()=>{
  expect(decodeSave(encodeSave(initial,gameCatalog,time),gameCatalog)).toMatchObject({ok:true,envelope:{state:initial}});
  const {s,gen}=setup();
  expect(s.inventory.map(i=>i.definitionId)).toEqual(['item.wood_table','item.stone_stool','item.fern_planter']);
  expect(s.shopStarterClaimed).toBe(true);
  expect(()=>claimShopStarter(s,gameCatalog,gen)).toThrow();
 });
 it('moves exact inventory instance to layout and prevents sale or repeated placement',()=>{
  const {s,table}=setup();
  const placed=placeDecoration(s,gameCatalog,table.id,{x:0,y:0,rotation:0});
  expect(placed.inventory).toHaveLength(2);
  expect(placed.shopLayout).toEqual([{item:table,x:0,y:0,rotation:0}]);
  expect(()=>sellNpc(placed,gameCatalog,table.id,1)).toThrow();
  expect(()=>placeDecoration(placed,gameCatalog,table.id,{x:2,y:0,rotation:0})).toThrow();
  expect(codexEntries(placed,gameCatalog).find(e=>e.itemId===table.definitionId)?.unlocked).toBe(true);
  expect(s.inventory).toHaveLength(3);
 });
 it('rotates rectangular footprint and rejects overlap, out-of-bounds, entrance and invalid rotations',()=>{
  const {s,table,plant}=setup();
  expect(footprint(table.definitionId,90)).toEqual({width:1,height:2});
  const placed=placeDecoration(s,gameCatalog,table.id,{x:0,y:0,rotation:90});
  for(const position of [{x:0,y:1,rotation:0},{x:7,y:5,rotation:0},{x:3,y:4,rotation:0},{x:-1,y:0,rotation:0},{x:1.5,y:1,rotation:0},{x:2,y:1,rotation:45}] as const)
   expect(()=>placeDecoration(placed,gameCatalog,plant.id,position as Parameters<typeof placeDecoration>[3])).toThrow();
  expect(()=>moveDecoration(placed,gameCatalog,table.id,{x:7,y:0,rotation:0})).toThrow();
  expect(placed.shopLayout?.[0]?.rotation).toBe(90);
 });
 it('moves and rotates its own footprint without collision; retrieves original metadata and identity',()=>{
  const {s,table}=setup();
  const named={...table,customName:'旅人的長桌',rarity:'rare' as const,craftedBy:'player.other' as const};
  const original={...s,inventory:[named,...s.inventory.slice(1)]};
  const a=placeDecoration(original,gameCatalog,named.id,{x:0,y:0,rotation:0});
  const b=moveDecoration(a,gameCatalog,named.id,{x:0,y:0,rotation:90});
  const c=moveDecoration(b,gameCatalog,named.id,{x:6,y:2,rotation:180});
  const saved=decodeSave(encodeSave(c,gameCatalog,time),gameCatalog);
  expect(saved).toMatchObject({ok:true,envelope:{state:c}});
  const back=retrieveDecoration(c,gameCatalog,named.id);
  expect(back.shopLayout).toEqual([]);
  expect(back.inventory.find(i=>i.id===named.id)).toEqual(named);
  expect(()=>retrieveDecoration(back,gameCatalog,named.id)).toThrow();
 });
 it('validates invalid imported geometry, type, quantity, metadata and globally duplicated IDs',()=>{
  const {s,table}=setup();const placed=placeDecoration(s,gameCatalog,table.id,{x:0,y:0,rotation:0});
  const entry=placed.shopLayout![0]!;
  for(const shopLayout of [null,[null],[{...entry,rotation:45}],[{...entry,x:7}],[{...entry,item:{...table,quantity:2}}],[{...entry,item:{...table,definitionId:'item.stone'}}],[{...entry,item:{...table,rarity:'bad'}}],[entry,{...entry,x:2}],[entry,{...entry,item:{...table,id:'instance.other'},x:1}]]){
   expect(decodeSave(JSON.stringify({format:'project-epoch',schemaVersion:2,savedAt:time,state:{...placed,shopLayout}}),gameCatalog)).toMatchObject({ok:false,code:'invalid_state'});
  }
  expect(()=>encodeSave({...placed,inventory:[...placed.inventory,table]},gameCatalog,time)).toThrow();
  expect(()=>addItems(placed,gameCatalog,{definitionId:'item.stone',quantity:1,rarity:'common',effects:[]},()=>table.id)).toThrow();
  expect(validLayout(placed.shopLayout,gameCatalog)).toBe(true);
 });
 it('purchases repeat furniture as single instances; rejects non-furniture placement',()=>{
  const gen=ids();const s=buyNpc({...initial,currency:50},gameCatalog,'item.wood_table',2,gen);
  // Two tables at 12 coins each (base sell value 8 × 1.5).
  expect(s.currency).toBe(26);expect(s.inventory).toHaveLength(2);
  const material=addItems(s,gameCatalog,{definitionId:'item.stone',quantity:1,rarity:'common',effects:[]},gen);
  expect(()=>placeDecoration(material,gameCatalog,material.inventory[2]!.id,{x:0,y:0,rotation:0})).toThrow();
 });
 it('derives metrics solely from placed furniture and preserves claimed flag after retrieval or sale',()=>{
  const {s,table,stool,plant,gen}=setup();
  let next=placeDecoration(s,gameCatalog,table.id,{x:0,y:0,rotation:0});
  next=placeDecoration(next,gameCatalog,stool.id,{x:2,y:0,rotation:0});
  next=placeDecoration(next,gameCatalog,plant.id,{x:3,y:0,rotation:0});
  expect(shopMetrics(next.shopLayout!)).toEqual({comfort:5,appeal:6,styles:['原始自然']});
  const back=retrieveDecoration(next,gameCatalog,table.id);
  expect(shopMetrics(back.shopLayout!)).toEqual({comfort:4,appeal:4,styles:['原始自然']});
  const sold=sellNpc(back,gameCatalog,table.id,1);
  expect(()=>claimShopStarter(sold,gameCatalog,gen)).toThrow();
 });
});
