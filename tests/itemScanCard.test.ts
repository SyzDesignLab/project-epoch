import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe,it,expect} from 'vitest';
import {itemDefinitions} from '../src/data/items';
import {itemDescriptions,describeItem} from '../src/data/itemDescriptions';
import {ItemScanCard} from '../src/features/inventory/components/ItemScanCard';
describe('item scan and description',()=>{
 it('has a unique written description for each current definition',()=>{
  expect(itemDefinitions.every(item=>Boolean(itemDescriptions[item.id]))).toBe(true);
  expect(new Set(itemDefinitions.map(item=>describeItem(item.id))).size).toBe(itemDefinitions.length);
 });
 it('keeps full scan and actual item data including custom name in inventory',()=>{
  const definition=itemDefinitions.find(item=>item.id==='item.stone')!;
  const html=renderToStaticMarkup(createElement(ItemScanCard,{definition,quantity:4,rarity:'rare',name:'自訂石頭'}));
  for(const label of ['EDEN EYE','SPECIMEN ID：item.stone','自訂石頭 ×4','稀有','CLASS 0','TRANSFER AUTHORIZED','物品介紹','破刀'])expect(html).toContain(label);
 });
});
