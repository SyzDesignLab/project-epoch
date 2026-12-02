import {useState,useEffect,type PointerEvent,type MouseEvent} from 'react';
import {ItemScanCard,type ItemScanProps} from './ItemScanCard';
interface Preview {key:string;item:ItemScanProps;x:number;y:number;touch:boolean;anchor:HTMLElement}
function position(anchor:HTMLElement){
 const rect=anchor.getBoundingClientRect();
 const width=Math.min(320,window.innerWidth-16);
 const x=rect.right+width+12<=window.innerWidth?rect.right+8:Math.max(8,rect.left-width-8);
 return {x,y:Math.max(8,Math.min(rect.top,window.innerHeight-300))};
}
export function useItemScanPopover(){
 const [preview,setPreview]=useState<Preview|null>(null);
 useEffect(()=>{
  // A layout scroll can arrive after pointer enter. Reposition a hovered card
  // instead of discarding it; touch previews may themselves be scrolled.
  const reposition=()=>setPreview(old=>{
   if(!old)return old;
   if(!old.anchor.isConnected)return null;
   if(old.touch)return old;
   if(!old.anchor.matches(':hover'))return null;
   const next=position(old.anchor);
   return old.x===next.x&&old.y===next.y?old:{...old,...next};
  });
  window.addEventListener('resize',reposition);window.addEventListener('scroll',reposition,true);
  return ()=>{window.removeEventListener('resize',reposition);window.removeEventListener('scroll',reposition,true);};
 },[]);
 function show(key:string,item:ItemScanProps,element:HTMLElement,touch:boolean){
  const next={key,item,...position(element),touch,anchor:element};
  setPreview(old=>old?.key===key&&old.anchor===element&&old.touch===touch&&old.x===next.x&&old.y===next.y&&old.item.definition===item.definition&&old.item.quantity===item.quantity&&old.item.rarity===item.rarity&&old.item.name===item.name?old:next);
 }
 function bind(key:string,item:ItemScanProps){
  // Pointer move also restores a preview after layout changes, without
  // treating a held button or touch/drag gesture as a hover.
  const hover=(event:PointerEvent<HTMLButtonElement>)=>{
   if(event.pointerType==='mouse'&&event.buttons===0&&!event.currentTarget.disabled)show(key,item,event.currentTarget,false);
  };
  return {onPointerEnter:hover,onPointerMove:hover,
   onPointerLeave:()=>setPreview(old=>old?.key===key&&!old.touch?null:old)};
 }
 function tap(key:string,item:ItemScanProps,event:MouseEvent<HTMLButtonElement>){
  const native=event.nativeEvent;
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
