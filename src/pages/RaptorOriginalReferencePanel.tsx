import {useEffect,useState} from 'react';
import {extractSourceCandidates} from '../game/entities/raptorSourceExtraction';
const source=new URL('../../docs/art/raptor/reference/original/master-multiview.webp',import.meta.url).href;
const directions=['N','NE','E','SE','S','SW','W','NW'] as const;
const cells:Partial<Record<typeof directions[number],number>>={N:0,NE:1,W:2,SW:3,S:4};
/** Source comparison only: preserve exact pixels and disclose unverified directions. */
export function RaptorOriginalReferencePanel(){
 const [state,setState]=useState<'loading'|'ready'|'error'>('loading');
 const [light,setLight]=useState(true);
 const [processed,setProcessed]=useState(false);
 const [candidates,setCandidates]=useState<Record<string,string>>({});
 useEffect(()=>{
  let active=true;
  const img=new Image();
  img.onload=()=>{if(!active)return;try{setCandidates(extractSourceCandidates(img));setState('ready');}catch{setState('error');}};
  img.onerror=()=>{if(active)setState('error');};
  img.src=source;
  return()=>{active=false;};
 },[]);
 return <section data-testid="raptor-original-reference" data-status={state} style={{marginTop:24}}>
  <h2>原始美術方向對照（不是正式 Master）</h2>
  <p>直接呈現你提供的第一排原畫，無重繪、旋轉或鏡像。五個裁切僅為原圖姿勢參考，並非已具備的遊戲方向。遊戲缺六方向（N、S、NW、SW、NE、SE），E/W僅為左右替代；正式獨立Master 0/8。</p>
  <label><input type="checkbox" checked={light} onChange={e=>setLight(e.target.checked)}/>原圖淺色背景</label>
  <label><input type="checkbox" checked={processed} onChange={e=>setProcessed(e.target.checked)}/>處理後PNG候選</label>
  {state==='error'&&<p role="alert">原始美術參考載入或尺寸檢查失敗。</p>}
  {state==='ready'&&<div style={{display:'grid',gridTemplateColumns:'repeat(4,minmax(0,1fr))',gap:8}}>
   {directions.map(d=>{
    const index=cells[d];
    return <div key={d} data-source-direction={d} data-source-kind={index===undefined?'missing':'original-crop'} data-runtime-direction-status={d==='E'||d==='W'?'legacy-substitute':'missing'} data-master-approved="false" style={{minWidth:0}}>
     <strong>{d}</strong><div style={{fontSize:12}}>{d==='E'||d==='W'?'遊戲：左右替代':'遊戲：缺失'}</div><div style={{fontSize:12}}>Master：未驗收</div>
     <div style={{aspectRatio:'1',display:'grid',placeItems:'center',background:light?'#efede4':'#192728'}}>
      {index===undefined?<span style={{fontSize:12,color:light?'#444':'#ddd'}}>無對應原圖裁切</span>:processed?<img data-source-png={d} alt={'原始提取候選 '+d} src={candidates[d]} style={{display:'block',width:'100%',height:'100%',objectFit:'contain'}}/>:<svg role="img" aria-label={'原始裁切 '+d} viewBox={`${index*324} 0 ${index===4?323:324} 320`} style={{display:'block',width:'100%',height:'100%',overflow:'hidden'}}>
       <image href={source} width={1619} height={971}/>
      </svg>}
     </div>
    </div>;
   })}
  </div>}
  <p>處理後候選為512×512獨立PNG，固定來源比例與初步腳底定位；仍須逐張確認輪廓與角度，未替換遊戲尺寸。</p>
 </section>;
}
