import {useState} from 'react';
import {assetUrl} from '../../../data/assets';
export function hudUrl(name:string){return assetUrl({key:'hud.'+name,path:'assets/ui/hud/'+name+'.png'});}
export function HudArt({name,className='',onLoad}:{name:string;className?:string;onLoad?:()=>void}){
 const [failed,setFailed]=useState(false);
 const [loaded,setLoaded]=useState(false);
 return failed?null:<img src={hudUrl(name)} className={'hud-art '+className+(loaded?' hud-image-loaded':'')} alt="" aria-hidden="true" draggable={false} onLoad={()=>{setLoaded(true);onLoad?.();}} onError={()=>setFailed(true)}/>;
}
export function HudButton({name,label,symbol,disabled,onClick,className='',expanded,pulse}:{name:string;label:string;symbol:string;disabled?:boolean;onClick:()=>void;className?:string;expanded?:boolean;pulse?:number}){
 const [ready,setReady]=useState(false);
 const [failed,setFailed]=useState(false);
 return <button type="button" className={'hud-button '+className+(ready?' hud-art-ready':'')} disabled={disabled??false} aria-label={label} title={label} aria-expanded={expanded} data-pulse={pulse} onClick={onClick}>
  {(!ready||name==='withdraw-button')&&<span className="hud-button-label" aria-hidden="true">{symbol}</span>}{!failed&&<img src={hudUrl(name)} alt="" aria-hidden="true" draggable={false} onLoad={()=>setReady(true)} onError={()=>{setFailed(true);setReady(false);}}/>}
  {pulse!==undefined&&pulse>0&&<span key={pulse} className="hud-interaction-flash" aria-hidden="true"/>}
 </button>;
}
