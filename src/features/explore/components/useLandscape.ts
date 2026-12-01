import {useEffect,useState,useRef} from 'react';
type LockableOrientation=ScreenOrientation&{lock?:(orientation:'landscape')=>Promise<void>};
const mobilePortrait=()=> (navigator.maxTouchPoints>0||window.matchMedia('(pointer: coarse)').matches)&&window.matchMedia('(orientation: portrait)').matches;
export function useLandscape(clear:()=>void){
 const [blocked,setBlocked]=useState(mobilePortrait);
 const blockedRef=useRef(blocked),ownedFullscreen=useRef(false),active=useRef(false);
 useEffect(()=>{
  active.current=true;
  const update=()=>{const next=mobilePortrait();blockedRef.current=next;setBlocked(next);if(next)clear();};
  window.addEventListener('resize',update);screen.orientation?.addEventListener('change',update);update();
  if(navigator.maxTouchPoints>0||window.matchMedia('(pointer: coarse)').matches)void (screen.orientation as LockableOrientation|undefined)?.lock?.('landscape').catch(()=>{});
  return ()=>{active.current=false;window.removeEventListener('resize',update);screen.orientation?.removeEventListener('change',update);if(navigator.maxTouchPoints>0||window.matchMedia('(pointer: coarse)').matches){try{screen.orientation?.unlock?.();}catch{/* unsupported */}}if(ownedFullscreen.current&&document.fullscreenElement)void document.exitFullscreen?.().catch(()=>{});};
 },[clear]);
 async function landscape(){
  try{if(!document.fullscreenElement&&document.documentElement.requestFullscreen){await document.documentElement.requestFullscreen();ownedFullscreen.current=true;}
   if(!active.current){if(ownedFullscreen.current&&document.fullscreenElement)await document.exitFullscreen();return;}
   await (screen.orientation as LockableOrientation|undefined)?.lock?.('landscape');
  }catch{/* iOS and unsupported browsers retain the rotate gate. */}
 }
 return {blocked,blockedRef,landscape};
}
