import {describe,it,expect} from 'vitest';
import {channelForMode,saveNamespace} from '../src/core/release/channel';
import {IndexedDbSaveRepository} from '../src/services/save/indexedDbRepository';
import {IDBFactory} from 'fake-indexeddb';
describe('release channels',()=>{
 it('keeps existing development storage and explicitly separates test and live builds',()=>{
  expect(channelForMode('production')).toBe('dev');
  expect(channelForMode('test')).toBe('dev');
  expect(channelForMode('staging')).toBe('staging');expect(channelForMode('live')).toBe('live');
  expect(saveNamespace('dev')).toEqual({database:'project-epoch-local',profiles:'epoch.local-profiles.v1',active:'epoch.active-profile.v1'});
  for(const field of ['database','profiles','active'] as const)expect(new Set(['dev','staging','live'].map(c=>saveNamespace(channelForMode(c))[field])).size).toBe(3);
 });
 it('prevents candidates from overwriting the existing development save',async()=>{
  const factory=new IDBFactory();
  const dev=new IndexedDbSaveRepository(()=>factory,saveNamespace('dev').database);
  const staging=new IndexedDbSaveRepository(()=>factory,saveNamespace('staging').database);
  const live=new IndexedDbSaveRepository(()=>factory,saveNamespace('live').database);
  expect(await dev.replace(null,'old')).toBe(true);
  expect(await staging.read()).toBeNull();expect(await live.read()).toBeNull();
  expect(await staging.replace(null,'test')).toBe(true);expect(await live.replace(null,'release')).toBe(true);
  expect(await dev.read()).toBe('old');expect(await staging.read()).toBe('test');expect(await live.read()).toBe('release');
 });
});
