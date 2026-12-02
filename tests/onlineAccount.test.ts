import {describe,it,expect,vi} from 'vitest';
import {readOnlineConfig} from '../src/core/account/onlineConfig';
import {OnlineAccountClient} from '../src/services/account/onlineAccount';
const config={url:'https://example.supabase.co',key:'sb_publishable_example'};
const uid='12345678-1234-4123-8123-123456789abc';
const other='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const session={token:'test-token',userId:uid};
const json=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status});
describe('optional hosted account adapter',()=>{
 it('fails closed for missing, non-HTTPS, redirected-path and privileged configuration',()=>{
  expect(readOnlineConfig(config.url,config.key)).toEqual(config);
  for(const url of ['http://example.supabase.co','https://example.supabase.co/path','https://evil.example','https://example.supabase.co?x=1'])expect(readOnlineConfig(url,config.key)).toBeNull();
  expect(readOnlineConfig(config.url,'sb_secret_example')).toBeNull();
  expect(readOnlineConfig(undefined,undefined)).toBeNull();
 });
 it('authenticates with the provider and verifies identity before reading assets',async()=>{
  const request=vi.fn<typeof fetch>().mockResolvedValueOnce(json({access_token:'test-token'})).mockResolvedValueOnce(json({id:uid})).mockResolvedValueOnce(json([{owner_id:uid,currency:12}])).mockResolvedValueOnce(json([{owner_id:uid,item_id:'item.stone',quantity:3}]));
  const client=new OnlineAccountClient(config,request);
  expect(await client.signIn(' test@example.com ','password')).toEqual(session);
  expect(request.mock.calls[0]?.[0]).toBe(config.url+'/auth/v1/token?grant_type=password');
  expect(request.mock.calls[1]?.[1]?.headers).toEqual({apikey:config.key,Authorization:'Bearer test-token'});
  expect(await client.assets(session)).toEqual({currency:12,items:[{itemId:'item.stone',quantity:3}]});
  expect(request.mock.calls.slice(2).every(call=>call[1]?.method==='GET')).toBe(true);
 });
 it('rejects cross-account data and failed authentication without fallback to local assets',async()=>{
  const request=vi.fn<typeof fetch>().mockResolvedValueOnce(json([{owner_id:other,currency:1}])).mockResolvedValueOnce(json([]));
  const client=new OnlineAccountClient(config,request);
  await expect(client.assets(session)).rejects.toThrow('身分不符');
  request.mockResolvedValueOnce(json({},401));
  await expect(client.signIn('test@example.com','wrong')).rejects.toThrow('無法驗證');
 });
 it('rejects invalid balances and duplicate inventory records',async()=>{
  const request=vi.fn<typeof fetch>().mockResolvedValueOnce(json([{owner_id:uid,currency:-1}])).mockResolvedValueOnce(json([]));
  const client=new OnlineAccountClient(config,request);
  await expect(client.assets(session)).rejects.toThrow('資產格式');
  const item={owner_id:uid,item_id:'item.stone',quantity:2};
  request.mockResolvedValueOnce(json([{owner_id:uid,currency:0}])).mockResolvedValueOnce(json([item,item]));
  await expect(client.assets(session)).rejects.toThrow('資產格式');
 });
 it('requests local provider signout using the session token',async()=>{
  const request=vi.fn<typeof fetch>().mockResolvedValueOnce(new Response(null,{status:204}));
  await new OnlineAccountClient(config,request).signOut(session);
  expect(request.mock.calls[0]?.[0]).toBe(config.url+'/auth/v1/logout?scope=local');
  expect(request.mock.calls[0]?.[1]?.headers).toEqual({apikey:config.key,Authorization:'Bearer test-token'});
 });
});
