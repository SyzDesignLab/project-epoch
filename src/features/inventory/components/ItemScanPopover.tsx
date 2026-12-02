import {useState,useEffect,type PointerEvent,type MouseEvent} from 'react';
import {ItemScanCard,type ItemScanProps} from './ItemScanCard';
interface Preview {key:string;item:ItemScanProps;x:number;y:number;touch:boolean}
export function useItemScanPopover(){
 const [preview,setPreview]=useState<Preview|null>(null);
 useEffect(()=>{
  const clear=()=>setPreview(null);
  window.addEventListener('resize',clear);window.addEventListener('scroll',clear,true);
  return ()=>{window.removeEventListener('resize',clear);window.removeEventListener('scroll',clear,true);};
 },[]);
 function show(key:string,item:ItemScanProps,element:HTMLElement,touch:boolean){
  const rect=element.getBoundingClientRect();
  const width=Math.min(320,window.innerWidth-16);
  const x=rect.right+width+12<=window.innerWidth?rect.right+8:Math.max(8,rect.left-width-8);
  setPreview({key,item,x,y:Math.max(8,Math.min(rect.top,window.innerHeight-300)),touch});
 }
 function bind(key:string,item:ItemScanProps){
  return {onPointerEnter:(event:PointerEvent<HTMLButtonElement>)=>{if(event.pointerType==='mouse'&&event.buttons===0)show(key,item,event.currentTarget,false);},
   onPointerLeave:()=>setPreview(old=>old?.key===key&&!old.touch?null:old)};
 }
 function tap(key:string,item:ItemScanProps,event:MouseEvent<HTMLButtonElement>){
  const native=event.nativeEvent;
  // Click may be a native MouseEvent or PointerEvent depending on the browser.
  const fromTouch='pointerType' in native&&native.pointerType==='touch';
  if(fromTouch||window.matchMedia('(hover: none)').matches)show(key,item,event.currentTarget,true);
 }
 return {preview,bind,tap,clear:()=>setPreview(null)};
}
export function ItemScanPopover({preview,onDismiss}:{preview:Preview|null;onDismiss:()=>void}){
 if(!preview)return null;
 return <aside role={preview.touch?'region':'tooltip'} aria-label="物品掃描" className={'item-scan-popover'+(preview.touch?' item-scan-popover-touch':'')} style={{left:preview.x,top:preview.y}}>
  {preview.touch&&<button className="item-scan-dismiss" type="button" onClick={onDismiss} aria-label="關閉物品掃描">×</button>}
  <ItemScanCard {...preview.item}/>
 </aside>;
}
