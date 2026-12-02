import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe,it,expect} from 'vitest';
import {ResourcePopup} from '../src/features/explore/components/ResourcePopup';
import {primitiveResources} from '../src/data/resourceNodes';
describe('material card art and status',()=>{
 it('uses the EDEN EYE terminal and displays the actual target and quantity',()=>{
  const node=primitiveResources[0]!;
  const html=renderToStaticMarkup(createElement(ResourcePopup,{node,available:true}));
  expect(html).toContain('creature-alert.png');
  expect(html).toContain('eden-original-frame');
  expect(html).toContain('resource-info-art');
  expect(html).toContain('eden-world-card');
  expect(html).toContain('eden-readout-header');
  expect(html).toContain('BIOSAFETY SCAN TERMINAL');
  expect(html).toContain('SPECIMEN ID：'+node.itemId);
  expect(html).toContain('CLASS 0');
  expect(html).toContain('TRANSFER AUTHORIZED');
  expect(html).toContain(node.id);
  expect(html).toContain('遠古木 ×'+node.quantity);
  expect(html).toContain('可採集 · E／互動鍵');
  const unavailable=renderToStaticMarkup(createElement(ResourcePopup,{node,available:false}));
  expect(unavailable).toContain('暫不可採集');
  expect(unavailable).toContain('TRANSFER AUTHORIZED');
 });
});
