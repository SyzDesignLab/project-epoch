import type {Position} from '../../../core/model/decoration';
export const FURNITURE_HOLD_MS=450;
export const HOLD_MOVE_TOLERANCE=10;
export function exceedsHoldTolerance(x:number,y:number,startX:number,startY:number){
 return Math.hypot(x-startX,y-startY)>HOLD_MOVE_TOLERANCE;
}
export function pickupAnchor(cell:{x:number;y:number}|null,offset:{x:number;y:number},rotation:Position['rotation']):Position{
 return cell?{x:cell.x-offset.x,y:cell.y-offset.y,rotation}:{x:-1,y:-1,rotation};
}
