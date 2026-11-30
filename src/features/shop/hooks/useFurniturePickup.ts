import {useEffect,useRef} from 'react';
import type {PointerEvent,MouseEvent} from 'react';
import type {PlacedDecoration,Position} from '../../../core/model/decoration';
import type {ItemInstanceId} from '../../../core/model/ids';
import {FURNITURE_HOLD_MS,exceedsHoldTolerance,pickupAnchor} from '../logic/pickup';
type Gesture={pointerId:number;startX:number;startY:number;offset:{x:number;y:number};entry:PlacedDecoration;active:boolean;timer:ReturnType<typeof setTimeout>};
export function useFurniturePickup({choose,preview,drop,cancel,busy}:{drop:(id:ItemInstanceId,position:Position)=>void;choose:(id:ItemInstanceId)=>void;preview:(position:Position)=>void;cancel:()=>void;busy:boolean}){
 const gridRef=useRef<HTMLDivElement>(null);
 const gesture=useRef<Gesture|null>(null);
 const suppressClick=useRef(false);
 function clear(){const g=gesture.current;if(g)clearTimeout(g.timer);gesture.current=null;return g;}
 useEffect(()=>()=>{if(gesture.current)clearTimeout(gesture.current.timer);gesture.current=null;},[]);
 useEffect(()=>{if(busy){if(gesture.current)clearTimeout(gesture.current.timer);gesture.current=null;}},[busy]);
 function down(e:PointerEvent<HTMLButtonElement>,entry:PlacedDecoration|undefined,x:number,y:number){
  if(!e.isPrimary||e.button!==0)return;
  suppressClick.current=false;
  clear();
  if(busy||!entry)return;
  const g:Gesture={pointerId:e.pointerId,startX:e.clientX,startY:e.clientY,offset:{x:x-entry.x,y:y-entry.y},entry,active:false,timer:setTimeout(()=>{
   if(gesture.current!==g)return;
   g.active=true;suppressClick.current=true;choose(g.entry.item.id);
  },FURNITURE_HOLD_MS)};
  gesture.current=g;
  e.currentTarget.setPointerCapture(e.pointerId);
 }
 function move(e:PointerEvent<HTMLButtonElement>){
  const g=gesture.current;if(!g||g.pointerId!==e.pointerId)return;
  if(!g.active){if(exceedsHoldTolerance(e.clientX,e.clientY,g.startX,g.startY)){suppressClick.current=true;clear();}return;}
  preview(targetPosition(e,g));
 }
 function targetPosition(e:PointerEvent<HTMLButtonElement>,g:Gesture){
  const cell=document.elementFromPoint(e.clientX,e.clientY)?.closest<HTMLElement>('[data-furniture-cell]');
  const target=cell&&gridRef.current?.contains(cell)?{x:Number(cell.dataset.x),y:Number(cell.dataset.y)}:null;
  return pickupAnchor(target,g.offset,g.entry.rotation);
 }
 function up(e:PointerEvent<HTMLButtonElement>){if(gesture.current?.pointerId!==e.pointerId)return; const g=clear();if(g?.active){suppressClick.current=true;drop(g.entry.item.id,targetPosition(e,g));}}
 function abort(e:PointerEvent<HTMLButtonElement>){if(gesture.current?.pointerId!==e.pointerId)return;const g=clear();if(g?.active){suppressClick.current=true;cancel();}}
 function click(e:MouseEvent<HTMLButtonElement>,action:()=>void){if(e.detail!==0&&suppressClick.current){suppressClick.current=false;return;}action();}
 return {gridRef,down,move,up,abort,click};
}
