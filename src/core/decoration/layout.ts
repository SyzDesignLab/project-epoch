import {decorationSpecs} from '../../data/decorations';
import type {Catalog} from '../model/catalog';
import type {PlacedDecoration,Position} from '../model/decoration';
import {rotations} from '../model/decoration';
import {isInteger,isRecord} from '../validation/primitives';
export const SHOP_WIDTH=8, SHOP_HEIGHT=6;
export const entranceCells=[{x:3,y:5},{x:4,y:5}] as const;
export function footprint(id:string,rotation:Position['rotation']){
 const spec=decorationSpecs[id as keyof typeof decorationSpecs];
 if(!spec)return undefined;
 return rotation===90||rotation===270?{width:spec.height,height:spec.width}:{width:spec.width,height:spec.height};
}
export function occupiedCells(id:string,position:Position):string[]{
 const size=footprint(id,position.rotation);
 if(!size)return [];
 return Array.from({length:size.height},(_,dy)=>Array.from({length:size.width},(_,dx)=>(position.x+dx)+':'+(position.y+dy))).flat();
}
/** Runtime validator for imported layout. Item metadata is separately validated with bag items. */
export function validLayout(value:unknown,catalog:Catalog):boolean{
 if(!Array.isArray(value)||value.length>SHOP_WIDTH*SHOP_HEIGHT)return false;
 const occupied=new Set(entranceCells.map(p=>p.x+':'+p.y));
 for(const entry of value){
  if(!isRecord(entry)||!isRecord(entry.item)||typeof entry.item.definitionId!=='string'||entry.item.quantity!==1||
   catalog.items.get(entry.item.definitionId)?.category!=='decoration'||catalog.items.get(entry.item.definitionId)?.maxStack!==1||
   !isInteger(entry.x)||!isInteger(entry.y)||!rotations.some(r=>r===entry.rotation))return false;
  const position={x:entry.x,y:entry.y,rotation:entry.rotation} as Position;
  const size=footprint(entry.item.definitionId,position.rotation);
  if(!size||position.x+size.width>SHOP_WIDTH||position.y+size.height>SHOP_HEIGHT)return false;
  for(const cell of occupiedCells(entry.item.definitionId,position)){
   if(occupied.has(cell))return false;
   occupied.add(cell);
  }
 }
 return true;
}
export function shopMetrics(layout:readonly PlacedDecoration[]){
 let comfort=0,appeal=0;const styles=new Set<string>();
 for(const entry of layout){const spec=decorationSpecs[entry.item.definitionId];if(spec){comfort+=spec.comfort;appeal+=spec.appeal;styles.add(spec.style);}}
 return {comfort,appeal,styles:[...styles]};
}
