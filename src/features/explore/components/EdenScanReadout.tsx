import type {ReactNode} from 'react';
import type {scanSample} from '../../../core/biosafety/edenEye';
interface Props {
 sampleId:string; name:string; meta:string; icon:ReactNode;
 scan?:ReturnType<typeof scanSample>; action?:string; compact?:boolean;
}
/** Shared visual terminal: safety authorization is independent from interaction readiness. */
export function EdenScanReadout({sampleId,name,meta,icon,scan,action,compact=false}:Props){
 const authorized=scan?.authorized===true;
 return <div className={'eden-readout'+(compact?' eden-readout-compact':'')} data-safety-class={scan?.level??'pending'} data-authorized={authorized}>
  <header className="eden-readout-header">
   <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 11V3H11M21 3H29V11M29 21V29H21M11 29H3V21M5 16Q16 3 27 16Q16 29 5 16Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/><circle cx="16" cy="16" r="4" fill="none" stroke="currentColor" strokeWidth="1.6"/><circle cx="16" cy="16" r="1.6" fill="currentColor"/></svg>
   <div><b>EDEN EYE</b><span>BIOSAFETY SCAN TERMINAL</span></div>
   <span className="eden-readout-signal" aria-hidden="true">▮▮▮</span>
  </header>
  <div className="eden-readout-specimen">
   <div className="eden-readout-icon" aria-hidden="true">{icon}</div>
   <div className="eden-readout-copy"><span className="eden-readout-id" title={sampleId}>SPECIMEN ID：{sampleId}</span><strong>{name}</strong><span>{meta}</span><b className="eden-readout-class">{scan?'CLASS '+scan.level:'CLASS — 待判定'}</b><span className="eden-readout-provisional">{scan?.provisional?'暫定測試樣本':'安全分級尚未建立'}</span></div>
  </div>
  {!compact&&<div className="eden-readout-transfer" data-authorized={authorized}>
   <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 21 6v6c0 5-5 8-9 10-4-2-9-5-9-10V6Z" fill="none" stroke="currentColor" strokeWidth="1.6"/>{authorized?<path d="m7 12 3 3 7-7" fill="none" stroke="currentColor" strokeWidth="1.7"/>:<path d="M12 7v6m0 3v1" stroke="currentColor" strokeWidth="1.7"/>}</svg>
   <div><b>{scan?.rule??'回收許可待確認'}</b><span>{authorized?'TRANSFER AUTHORIZED':scan?'TRANSFER NOT AUTHORIZED':'TRANSFER PENDING'}</span></div>
  </div>}
  {!compact&&action&&<div className="eden-readout-action">{action}</div>}
 </div>;
}
