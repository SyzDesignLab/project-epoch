import type {OnlineConfig} from '../../core/account/onlineConfig';
export interface OnlineSession{readonly token:string;readonly userId:string}
export interface OnlineAssets{readonly currency:number;readonly items:readonly {itemId:string;quantity:number}[]}
type JsonObject=Record<string,unknown>;
function object(value:unknown):JsonObject{
 if(!value||typeof value!=='object'||Array.isArray(value))throw new Error('伺服器回應格式無效。');
 return value as JsonObject;
}
function count(value:unknown):number{
 if(typeof value!=='number'||!Number.isSafeInteger(value)||value<0)throw new Error('伺服器資產格式無效。');
 return value;
}
function uuid(value:unknown):value is string{return typeof value==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);}
export class OnlineAccountClient{
 constructor(private readonly config:OnlineConfig,private readonly request:typeof fetch=fetch){}
 private async call(path:string,method:'GET'|'POST',token?:string,body?:JsonObject):Promise<Response>{
  const headers:Record<string,string>={apikey:this.config.key};
  if(token)headers.Authorization='Bearer '+token;
  if(body)headers['Content-Type']='application/json';
  const response=await this.request(this.config.url+path,{method,headers,...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(15000),redirect:'error',cache:'no-store'});
  if(!response.ok){
   if(response.status===429)throw new Error('操作過於頻繁，請稍後再試。');
   if(response.status===401||response.status===403||response.status===400)throw new Error('無法驗證帳號或存取資料，請確認帳號及登入狀態。');
   throw new Error('線上服務暫時無法使用。');
  }
  return response;
 }
 async signIn(email:string,password:string):Promise<OnlineSession>{
  const response=await this.call('/auth/v1/token?grant_type=password','POST',undefined,{email:email.trim(),password});
  const data=object(await response.json());
  if(typeof data.access_token!=='string'||!data.access_token)throw new Error('伺服器未核發登入憑證。');
  // Fetch verified user from Auth instead of accepting an identity from local storage.
  const user=object(await (await this.call('/auth/v1/user','GET',data.access_token)).json());
  if(!uuid(user.id))throw new Error('伺服器帳號格式無效。');
  return {token:data.access_token,userId:user.id};
 }
 async assets(session:OnlineSession):Promise<OnlineAssets>{
  const [walletResponse,itemsResponse]=await Promise.all([
   this.call('/rest/v1/epoch_wallets?select=owner_id,currency','GET',session.token),
   this.call('/rest/v1/epoch_assets?select=owner_id,item_id,quantity&order=item_id.asc','GET',session.token),
  ]);
  const wallets:unknown=await walletResponse.json(),items:unknown=await itemsResponse.json();
  if(!Array.isArray(wallets)||wallets.length!==1||!Array.isArray(items))throw new Error('線上資產尚未建立或回應不完整。');
  const wallet=object(wallets[0]);
  if(wallet.owner_id!==session.userId)throw new Error('伺服器資產身分不符。');
  const seen=new Set<string>();
  return {currency:count(wallet.currency),items:items.map(value=>{
   const row=object(value);
   if(row.owner_id!==session.userId||typeof row.item_id!=='string'||!/^item\.[a-z0-9][a-z0-9_-]{0,79}$/.test(row.item_id)||seen.has(row.item_id))throw new Error('伺服器資產格式無效。');
   const quantity=count(row.quantity);
   if(quantity===0)throw new Error('伺服器資產格式無效。');
   seen.add(row.item_id);
   return {itemId:row.item_id,quantity};
  })};
 }
 async signOut(session:OnlineSession):Promise<void>{
  await this.call('/auth/v1/logout?scope=local','POST',session.token);
 }
}
