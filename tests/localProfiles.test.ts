import {describe,it,expect} from 'vitest';
import {createProfile,parseProfiles,resolveProfile,PRIMARY_PROFILE} from '../src/core/account/localProfiles';
describe('local visitor profiles',()=>{
 const id='profile.12345678-1234-4123-8123-123456789abc';
 it('keeps the legacy visitor and only adds a valid distinct identity',()=>{
  const original=parseProfiles(null);
  expect(original).toEqual([PRIMARY_PROFILE]);
  const next=createProfile(original,' 新訪客 ',id);
  expect(parseProfiles(JSON.stringify([next]))).toEqual([PRIMARY_PROFILE,{id,name:'新訪客'}]);
  expect(resolveProfile([PRIMARY_PROFILE,next],id)).toBe(id);
  expect(resolveProfile([PRIMARY_PROFILE],id)).toBe('primary');
 });
 it('does not silently overwrite malformed registries or duplicate identities',()=>{
  expect(()=>parseProfiles('[{"id":"primary","name":"fake"}]')).toThrow();
  expect(()=>parseProfiles('bad')).toThrow();
  const profile=createProfile([PRIMARY_PROFILE],'訪客',id);
  expect(()=>createProfile([PRIMARY_PROFILE,profile],'重複',id)).toThrow();
  expect(()=>createProfile([PRIMARY_PROFILE],' ','bad')).toThrow();
 });
});
