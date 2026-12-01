import {WORLD_WIDTH,WORLD_HEIGHT,type WorldPoint} from '../config/dimensions';
import {VIEW_WIDTH,VIEW_HEIGHT} from '../config/renderResolution';
const clamp=(value:number,min:number,max:number)=>Math.max(min,Math.min(max,value));
export function cameraTarget(player:WorldPoint,worldWidth= WORLD_WIDTH,worldHeight= WORLD_HEIGHT):WorldPoint{
 return {x:clamp(player.x-VIEW_WIDTH/2,0,Math.max(0,worldWidth-VIEW_WIDTH)),y:clamp(player.y-VIEW_HEIGHT/2,0,Math.max(0,worldHeight-VIEW_HEIGHT))};
}
/** One shared camera origin per rendered frame, without React state updates. */
export function followCamera(previous:WorldPoint,player:WorldPoint,deltaMs:number,worldWidth=WORLD_WIDTH,worldHeight=WORLD_HEIGHT):WorldPoint{
 const target=cameraTarget(player,worldWidth,worldHeight);
 const a=1-Math.exp(-Math.max(0,Math.min(100,Number.isFinite(deltaMs)?deltaMs:0))/65);
 const next=(p:number,t:number)=>Math.abs(p-t)<.05?t:p+(t-p)*a;
 return {x:next(previous.x,target.x),y:next(previous.y,target.y)};
}
export function projectWorld(point:WorldPoint,origin:WorldPoint):WorldPoint{
 return {x:point.x-origin.x,y:point.y-origin.y};
}
