import {useState,type FormEvent} from 'react';
import {Panel} from '../../components/ui/Panel';
import {onlineConfig} from '../../core/account/onlineConfig';
import {OnlineAccountClient,type OnlineSession,type OnlineAssets} from '../../services/account/onlineAccount';
const client=onlineConfig?new OnlineAccountClient(onlineConfig):null;
export function OnlineAccountPanel(){
 const [email,setEmail]=useState('');
 const [password,setPassword]=useState('');
 const [session,setSession]=useState<OnlineSession|null>(null);
 const [assets,setAssets]=useState<OnlineAssets|null>(null);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 async function login(event:FormEvent<HTMLFormElement>){
  event.preventDefault();
  if(!client||busy)return;
  setBusy(true);setError('');setAssets(null);
  try{
   const verified=await client.signIn(email,password);
   setSession(verified);
   setAssets(await client.assets(verified));
  }catch(reason){setError(reason instanceof Error?reason.message:'線上連線失敗。');}
  finally{setPassword('');setBusy(false);}
 }
 async function refresh(){
  if(!client||!session||busy)return;
  setBusy(true);setError('');setAssets(null);
  try{setAssets(await client.assets(session));}
  catch(reason){setError(reason instanceof Error?reason.message:'無法讀取線上資產。');}
  finally{setBusy(false);}
 }
 async function logout(){
  if(!client||!session||busy)return;
  setBusy(true);setError('');
  try{await client.signOut(session);}
  catch{setError('本機登入狀態已清除，但遠端登出未確認。');}
  finally{setSession(null);setAssets(null);setPassword('');setBusy(false);}
 }
 return <Panel>
  <h2>線上渡界者帳號</h2>
  {!client?<p role="status">線上服務尚未配置，目前仍為本機遊玩模式。</p>:<>
   <p className="muted">測試帳號由管理者建立。此區只讀取獨立的伺服器資產，不會同步本機角色；離開設定頁或重新整理後需重新登入。</p>
   {!session?<form className="online-account-form" onSubmit={login}>
    <label>電子郵件<input type="email" autoComplete="username" required maxLength={254} value={email} onChange={event=>setEmail(event.target.value)} disabled={busy}/></label>
    <label>密碼<input type="password" autoComplete="current-password" required maxLength={128} value={password} onChange={event=>setPassword(event.target.value)} disabled={busy}/></label>
    <button type="submit" disabled={busy}>登入線上測試帳號</button>
   </form>:<>
    <p role="status">線上身分已驗證</p>
    {assets?<><p>伺服器貨幣：{assets.currency}</p><p>伺服器物資：{assets.items.length===0?'尚無物資':assets.items.length+' 種'}</p>
     {assets.items.length>0&&<ul>{assets.items.map(item=><li key={item.itemId}>{item.itemId} ×{item.quantity}</li>)}</ul>}</>:<p>尚未取得伺服器資產。</p>}
    <div className="save-actions"><button disabled={busy} onClick={refresh}>重新讀取線上資產</button><button disabled={busy} onClick={logout}>登出線上帳號</button></div>
   </>}
  </>}
  {busy&&<p role="status">正在連接線上服務…</p>}
  {error&&<p role="alert">{error}</p>}
  <p className="muted">本機進度與線上資產分開；目前沒有公開註冊、雲端同步、交易或付款功能。</p>
 </Panel>;
}
