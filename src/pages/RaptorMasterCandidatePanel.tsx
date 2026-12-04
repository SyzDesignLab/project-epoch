import {useEffect,useState} from 'react';
import {assetUrl} from '../data/assets';
import {RaptorOriginalReferencePanel} from './RaptorOriginalReferencePanel';
const directions=['N','NE','E','SE','S','SW','W','NW'] as const;
const path='assets/sprites/creatures/raptor/master/';
const url=(name:string)=>assetUrl({key:'raptor.master.'+name,path:path+name});
type Status='loading'|'missing'|'rejected'|'candidate-unapproved'|'error';
/** Candidate-only preview. No game texture registration or animation substitution. */
export function RaptorMasterCandidatePanel(){
 const [status,setStatus]=useState<Status>('loading');
 const [light,setLight]=useState(false);
 const [guide,setGuide]=useState(true);
 const [failed,setFailed]=useState<string[]>([]);
 useEffect(()=>{
  let active=true;
  fetch(url('candidate-status.json')).then(async response=>{
   if(!response.ok)throw new Error('candidate status unavailable');
   const data=await response.json();
   if(!active)return;
   if(data.status==='missing')setStatus('missing');
   else if(data.status==='rejected')setStatus('rejected');
   else if(data.status==='candidate-unapproved'&&JSON.stringify(data.directions)===JSON.stringify(directions))setStatus('candidate-unapproved');
   else setStatus('error');
  }).catch(()=>{if(active)setStatus('error');});
  return()=>{active=false;};
 },[]);
 return <section data-testid="raptor-master-candidate" data-status={failed.length?'error':status} style={{marginTop:24}}>
  <h2>八方向 Master 候選原畫（未驗收）</h2>
  <p>獨立靜止原畫預覽。不是八方向動畫，未更換遊戲內迅猛龍。尺寸與角色一致性仍須驗收。</p>
  {status==='loading'&&<p>載入候選素材狀態…</p>}
  {status==='missing'&&<p role="status">候選 ZIP 尚未入庫，目前無候選圖可預覽。</p>}
  {status==='rejected'&&<p role="status">上一批候選原畫前肢結構不合格，已退件，等待重新繪製。</p>}
  {status==='error'&&<p role="alert">候選素材狀態讀取失敗。</p>}
  {status==='candidate-unapproved'&&<>
   <label><input type="checkbox" checked={light} onChange={e=>setLight(e.target.checked)}/>淺色背景</label>
   <label><input type="checkbox" checked={guide} onChange={e=>setGuide(e.target.checked)}/>候選腳底定位</label>
   {failed.length>0&&<p role="alert">圖片載入失敗：{failed.join('、')}</p>}
   <div style={{display:'grid',gridTemplateColumns:'repeat(4,minmax(0,1fr))',gap:8}}>
    {directions.map(d=><div key={d} style={{minWidth:0}}>
     <strong>{d}</strong>
     <div style={{position:'relative',background:light?'#efede4':'#192728',aspectRatio:'1/1'}}>
      <img data-master-direction={d} alt={'候選原畫 '+d} src={url('raptor_master_'+d.toLowerCase()+'.png')} onError={()=>setFailed(prev=>prev.includes(d)?prev:[...prev,d])} style={{display:'block',width:'100%',height:'100%',objectFit:'contain'}}/>
      {guide&&<span aria-hidden="true" style={{position:'absolute',top:'75%',left:'42%',width:'16%',height:1,background:'#63b9b0',pointerEvents:'none'}}/>}
     </div>
    </div>)}
   </div>
  </>}
  <RaptorOriginalReferencePanel/>
 </section>;
}
