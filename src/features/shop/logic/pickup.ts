import type {Position} from '../../../core/model/decoration';
export const FURNITURE_HOLD_MS=450;
export const HOLD_MOVE_TOLERANCE=10;
export function exceedsHoldTolerance(x:number,y:number,startX:number,startY:number){
 return Math.hypot(x-startX,y-startY)>HOLD_MOVE_TOLERANCE;
}
export function pickupAnchor(cell:{x:number;y:number}|null,offset:{x:number;y:number},rotation:Position['rotation']):Position{
 return cell?{x:cell.x-offset.x,y:cell.y-offset.y,rotation}:{x:-1,y:-1,rotation};
}

import type {Catalog} from '../../../core/model/catalog';
import type {PlacedDecoration} from '../../../core/model/decoration';
import type {ItemInstanceId} from '../../../core/model/ids';
import {validLayout} from '../../../core/decoration/layout';
export function canDropFurniture(layout:readonly PlacedDecoration[],catalog:Catalog,id:ItemInstanceId,position:Position){
 const entry=layout.find(p=>p.item.id===id);
 return !!entry&&validLayout(layout.map(p=>p.item.id===id?{item:p.item,...position}:p),catalog);
}
