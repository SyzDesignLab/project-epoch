import {useRef,useState} from 'react';
import {assetUrl} from '../../../data/assets';
export function hudUrl(name:string){return assetUrl({key:'hud.'+name,path:'assets/ui/hud/'+name+'.png'});}
export function HudArt({name,className='',onLoad}:{name:string;className?:string;onLoad?:()=>void}){
 const [failed,setFailed]=useState(false);
 const [loaded,setLoaded]=useState(false);
 return failed?null:<img src={hudUrl(name)} className={'hud-art '+className+(loaded?' hud-image-loaded':'')} alt="" aria-hidden="true" draggable={false} onLoad={()=>{setLoaded(true);onLoad?.();}} onError={()=>setFailed(true)}/>;
}
export function HudButton({name,label,symbol,disabled,onClick,className='',expanded,pulse,immediateTouch=false}:{name:string;label:string;symbol:string;disabled?:boolean;onClick:()=>void;className?:string;expanded?:boolean;pulse?:number;immediateTouch?:boolean}){
 const lastTouch=useRef(-Infinity);
 const [ready,setReady]=useState(false);
 const [failed,setFailed]=useState(false);
 return <button type="button" className={'hud-button '+className+(ready?' hud-art-ready':'')} disabled={disabled??false} aria-label={label} title={label} aria-expanded={expanded} data-pulse={pulse} onPointerDown={event=>{if(immediateTouch&&event.pointerType==='touch'&&!disabled){event.preventDefault();lastTouch.current=performance.now();onClick();}}} onClick={event=>{const pointerType=(event.nativeEvent as PointerEvent).pointerType;if(immediateTouch&&(pointerType==='touch'||(event.detail>0&&performance.now()-lastTouch.current<750)))return;onClick();}}>
  {(!ready||name==='withdraw-button')&&<span className="hud-button-label" aria-hidden="true">{symbol}</span>}{!failed&&<img src={hudUrl(name)} alt="" aria-hidden="true" draggable={false} onLoad={()=>setReady(true)} onError={()=>{setFailed(true);setReady(false);}}/>}
  {pulse!==undefined&&pulse>0&&<span key={pulse} className="hud-interaction-flash" aria-hidden="true"/>}
 </button>;
}
