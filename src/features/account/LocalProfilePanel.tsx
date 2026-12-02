import {useState} from 'react';
import {Panel} from '../../components/ui/Panel';
import {createProfile,parseProfiles,PROFILE_LIMIT,PROFILE_STORAGE_KEY,PRIMARY_PROFILE,type LocalProfile} from '../../core/account/localProfiles';
function initial(){
 try{return {profiles:parseProfiles(localStorage.getItem(PROFILE_STORAGE_KEY)),error:''};}
 catch{return {profiles:[PRIMARY_PROFILE] as LocalProfile[],error:'無法讀取本機訪客清單，原存檔仍保留。'};}
}
export function LocalProfilePanel({active,busy,onSwitch}:{active:string;busy:boolean;onSwitch:(id:string)=>void}){
 const [data,setData]=useState(initial);
 const [name,setName]=useState('');
 function create(){
  try{
   const profiles=parseProfiles(localStorage.getItem(PROFILE_STORAGE_KEY));
   const next=createProfile(profiles,name,'profile.'+crypto.randomUUID());
   const list=[...profiles,next];
   localStorage.setItem(PROFILE_STORAGE_KEY,JSON.stringify(list.filter(p=>p.id!=='primary')));
   setData({profiles:list,error:''});setName('');
  }catch(reason){setData(old=>({...old,error:reason instanceof Error?reason.message:String(reason)}));}
 }
 function select(id:string){
  try{onSwitch(id);}catch(reason){setData(old=>({...old,error:reason instanceof Error?reason.message:String(reason)}));}
 }
 return <Panel>
  <h2>渡界者訪客身分</h2>
  <p className="muted">本機測試模式 · 各訪客獨立存檔，不是線上登入；原有訪客保留原本進度。尚無雲端同步或交易資格。</p>
  <div className="local-profile-list">{data.profiles.map(profile=><button type="button" key={profile.id} aria-pressed={profile.id===active} disabled={busy||profile.id===active} onClick={()=>select(profile.id)}>{profile.name}{profile.id===active?'（目前使用）':''}</button>)}</div>
  <label>新增本機訪客<input maxLength={24} value={name} onChange={event=>setName(event.target.value)} placeholder="訪客名稱"/></label>
  <button type="button" disabled={busy||!name.trim()||data.profiles.length>=PROFILE_LIMIT} onClick={create}>建立獨立訪客</button>
  <p className="muted">最多 {PROFILE_LIMIT} 個訪客；切換不會搬移或合併存檔。請在據點完成結算後再切換。正式帳號服務尚未啟用。</p>
  {data.error&&<p role="alert">{data.error}</p>}
 </Panel>;
}
