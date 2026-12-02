import {useEffect,useRef,useState} from 'react';
import {EveRenderer} from '../game/eve/renderer';
import {EVE_VIEWS,EVE_MOTIONS,EVE_FUNCTIONS,EVE_EXPRESSIONS,EVE_TUNING,advanceEveAnimation,initialEveAnimation,type EveView,type EveMotion,type EveFunction,type EveExpression,type EveTuning} from '../game/eve/animation';
import {EVE_LAYERS,allEveLayers,EVE_WHITE,type EveLayers} from '../game/eve/skin';
import {Panel} from '../components/ui/Panel';
const layerNames=['機身','外殼','接縫','電子面板','眼睛','眼部發光','後環','前環','環形能量','陰影','拖尾（下批）','數據粒子','全息投影'];
export function EveLabPage(){
 const canvas=useRef<HTMLCanvasElement>(null);
 const [view,setView]=useState<EveView>('three-quarter');
 const [motion,setMotion]=useState<EveMotion>('idle');
 const [functionState,setFunction]=useState<EveFunction>('none');
 const [expression,setExpression]=useState<EveExpression|'auto'>('auto');
 const [layers,setLayers]=useState<EveLayers>(allEveLayers);
 const [tuning,setTuning]=useState<EveTuning>(EVE_TUNING);
 const [zoom,setZoom]=useState(1);
 const [background,setBackground]=useState('dark');
 const [playing,setPlaying]=useState(true);
 const [actual,setActual]=useState(false);
 const [error,setError]=useState('');
 const controls=useRef({view,motion,functionState,expression,layers,tuning,playing});
 useEffect(()=>{controls.current={view,motion,functionState,expression,layers,tuning,playing};},[view,motion,functionState,expression,layers,tuning,playing]);
 useEffect(()=>{
  const context=canvas.current?.getContext('2d');if(!context)return;
  const renderer=new EveRenderer();let anim=initialEveAnimation(),last=0,frame=0;
  const render=(now:number)=>{
   const c=controls.current,dt=last&&c.playing?Math.min(100,now-last):0;last=now;
   const direction=c.motion==='turn'?Math.sin(anim.time*1.8):c.motion==='move'||c.motion==='boost'?1:0;
   anim=advanceEveAnimation(anim,{motion:c.motion,functionState:c.functionState,expression:c.expression==='auto'?undefined:c.expression,direction,speed:c.motion==='boost'?1:c.motion==='move'?.55:0},dt,c.tuning);
   renderer.draw(context,anim,c.view,c.layers,c.tuning);frame=requestAnimationFrame(render);
  };frame=requestAnimationFrame(render);return()=>cancelAnimationFrame(frame);
 },[]);
 function exportPng(){
  canvas.current?.toBlob(blob=>{
   if(!blob){setError('無法匯出圖片');return;}
   const url=URL.createObjectURL(blob),a=document.createElement('a');
   a.href=url;a.download='eve-00-'+view+'.png';a.click();window.setTimeout(()=>URL.revokeObjectURL(url),1000);
  },'image/png');
 }
 return <div className="page-stack eve-lab">
  <div className="page-heading"><span className="eyebrow">DEV / EVE-00 ART LAB</span><h1>EVE 美術與動畫測試室</h1><p>與探索場景共用分層 Canvas 渲染器。程式手繪版本，尚待正式美術驗收。</p><a href="#/settings">返回設定</a></div>
  <Panel><div className={'eve-lab-preview eve-bg-'+background}><canvas ref={canvas} width={512} height={512} aria-label="EVE 即時動畫預覽" style={{width:actual?EVE_WHITE.worldSize+'px':Math.round(270*zoom)+'px'}}/></div>
   <div className="save-actions"><button onClick={()=>setPlaying(!playing)}>{playing?'暫停':'播放'}</button><button onClick={()=>setActual(!actual)}>{actual?'回到放大預覽':'遊戲尺寸'}</button><button onClick={exportPng}>匯出透明 PNG</button></div>{error&&<p role="alert">{error}</p>}
  </Panel>
  <Panel><div className="eve-lab-controls">
   <label>視角<select value={view} onChange={e=>setView(e.target.value as EveView)}>{EVE_VIEWS.map(v=><option key={v} value={v}>{v}</option>)}</select></label>
   <label>移動動畫<select value={motion} onChange={e=>setMotion(e.target.value as EveMotion)}>{EVE_MOTIONS.map(v=><option key={v}>{v}</option>)}</select></label>
   <label>功能狀態<select value={functionState} onChange={e=>setFunction(e.target.value as EveFunction)}>{EVE_FUNCTIONS.map(v=><option key={v}>{v}</option>)}</select></label>
   <label>電子眼<select value={expression} onChange={e=>setExpression(e.target.value as EveExpression|'auto')}><option value="auto">自動</option>{EVE_EXPRESSIONS.map(v=><option key={v}>{v}</option>)}</select></label>
   <label>背景<select value={background} onChange={e=>setBackground(e.target.value)}><option value="dark">深色</option><option value="light">淺色</option><option value="transparent">透明格紋</option></select></label>
   <label>縮放 {zoom.toFixed(1)}×<input type="range" min=".5" max="2" step=".1" value={zoom} onChange={e=>setZoom(Number(e.target.value))}/></label>
   {(['height','spin','intensity','quality'] as const).map((key,i)=><label key={key}>{['懸浮高度','環轉速','光效強度','粒子品質'][i]} {tuning[key].toFixed(1)}<input type="range" min="0" max={key==='quality'?1:2} step=".1" value={tuning[key]} onChange={e=>setTuning(old=>({...old,[key]:Number(e.target.value)}))}/></label>)}
  </div><h2>圖層</h2><div className="eve-lab-controls">{EVE_LAYERS.map((key,i)=><label key={key}><input type="checkbox" checked={layers[key]} disabled={key==='trail'} onChange={e=>setLayers(old=>({...old,[key]:e.target.checked}))}/>{layerNames[i]}</label>)}</div></Panel>
 </div>;
}
