import {useEffect,useState} from 'react';
const source=new URL('../../docs/art/raptor/reference/original/master-multiview.webp',import.meta.url).href;
const directions=['N','NE','E','SE','S','SW','W','NW'] as const;
const cells:Partial<Record<typeof directions[number],number>>={N:0,NE:1,W:2,SW:3,S:4};
/** Source comparison only: preserve exact pixels and disclose unverified directions. */
export function RaptorOriginalReferencePanel(){
 const [state,setState]=useState<'loading'|'ready'|'error'>('loading');
 const [light,setLight]=useState(true);
 useEffect(()=>{
  let active=true;
  const img=new Image();
  img.onload=()=>{if(active)setState(img.naturalWidth===1619&&img.naturalHeight===971?'ready':'error');};
  img.onerror=()=>{if(active)setState('error');};
  img.src=source;
  return()=>{active=false;};
 },[]);
 return <section data-testid="raptor-original-reference" data-status={state} style={{marginTop:24}}>
  <h2>原始美術方向對照（不是正式 Master）</h2>
  <p>直接呈現你提供的第一排原畫，無重繪、旋轉或鏡像。五個方向為暫定辨識，待確認視角及比例；其餘三個方向待補繪。</p>
  <label><input type="checkbox" checked={light} onChange={e=>setLight(e.target.checked)}/>原圖淺色背景</label>
  {state==='error'&&<p role="alert">原始美術參考載入或尺寸檢查失敗。</p>}
  {state==='ready'&&<div style={{display:'grid',gridTemplateColumns:'repeat(4,minmax(0,1fr))',gap:8}}>
   {directions.map(d=>{
    const index=cells[d];
    return <div key={d} data-source-direction={d} data-source-kind={index===undefined?'missing':'original-crop'} style={{minWidth:0}}>
     <strong>{d}</strong>
     <div style={{aspectRatio:'1',display:'grid',placeItems:'center',background:light?'#efede4':'#192728'}}>
      {index===undefined?<span style={{fontSize:12,color:light?'#444':'#ddd'}}>待補繪</span>:<svg role="img" aria-label={'原始裁切 '+d} viewBox={`${index*324} 0 ${index===4?323:324} 320`} style={{display:'block',width:'100%',height:'100%',overflow:'hidden'}}>
       <image href={source} width={1619} height={971}/>
      </svg>}
     </div>
    </div>;
   })}
  </div>}
  <p>原圖尚未精細去背或腳底校準，不替換已驗收的遊戲尺寸。</p>
 </section>;
}
