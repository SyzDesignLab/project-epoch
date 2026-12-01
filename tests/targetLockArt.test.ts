import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe,it,expect} from 'vitest';
import {LockArt} from '../src/features/explore/components/TargetLocks';
import {LOCK_COLORS,type LockStyle} from '../src/game/systems/hud';
describe('lock artwork',()=>{
 it.each(Object.keys(LOCK_COLORS) as LockStyle[])('renders transparent four corners and center cross for %s',variant=>{
  const html=renderToStaticMarkup(createElement(LockArt,{variant,compact:variant==='gather'}));
  expect(html).toContain('class="lock-edge"');
  expect(html).toContain('M43 50H57 M50 43V57');
  expect(html).toContain(LOCK_COLORS[variant]);
  expect(html).not.toContain('<rect');
 });
});
