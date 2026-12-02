import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe,it,expect} from 'vitest';
import {scanSample} from '../src/core/biosafety/edenEye';
import {EdenScanReadout} from '../src/features/explore/components/EdenScanReadout';
describe('EDEN EYE terminal',()=>{
 const base={sampleId:'item.stone',name:'石頭 ×4',meta:'普通 · 材料',icon:createElement('span',null,'◆')};
 it('shows real sample ID and authorized classification independent of gather availability',()=>{
  const html=renderToStaticMarkup(createElement(EdenScanReadout,{...base,scan:scanSample('item.stone'),action:'暫不可採集'}));
  for(const label of ['EDEN EYE','BIOSAFETY SCAN TERMINAL','SPECIMEN ID：item.stone','CLASS 0','TRANSFER AUTHORIZED','暫不可採集','暫定測試樣本'])expect(html).toContain(label);
  expect(html).toContain('data-authorized="true"');
 });
 it('renders only header and sample for compact world cards',()=>{
  const html=renderToStaticMarkup(createElement(EdenScanReadout,{...base,scan:scanSample('item.stone'),action:'暫不可採集',compact:true}));
  expect(html).toContain('eden-readout-compact');expect(html).toContain('CLASS 0');
  expect(html).not.toContain('TRANSFER AUTHORIZED');expect(html).not.toContain('暫不可採集');
 });
 it('distinguishes unknown sample rejection from pending creature classification',()=>{
  const blocked=renderToStaticMarkup(createElement(EdenScanReadout,{...base,scan:scanSample('item.resin')}));
  expect(blocked).toContain('TRANSFER NOT AUTHORIZED');
  const pending=renderToStaticMarkup(createElement(EdenScanReadout,{...base,sampleId:'enemy.test'}));
  expect(pending).toContain('TRANSFER PENDING');
  expect(pending).not.toContain('CLASS 0');
 });
});
