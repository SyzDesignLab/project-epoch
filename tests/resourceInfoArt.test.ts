import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe,it,expect} from 'vitest';
import {ResourcePopup} from '../src/features/explore/components/ResourcePopup';
import {primitiveResources} from '../src/data/resourceNodes';
describe('material card art and status',()=>{
 it('uses the original creature silhouette and displays the actual target and quantity',()=>{
  const node=primitiveResources[0]!;
  const html=renderToStaticMarkup(createElement(ResourcePopup,{node,available:true}));
  expect(html).toContain('creature-alert.png');
  expect(html).toContain('resource-info-art');
  expect(html).toContain(node.id);
  expect(html).toContain('遠古木');
  expect(html).toContain('可採集 · E／互動鍵');
  expect(renderToStaticMarkup(createElement(ResourcePopup,{node,available:false}))).toContain('暫不可採集');
 });
});
