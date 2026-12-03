import type {EveExpression,EveFunction} from './animation';
export interface EveInteraction {readonly count:number;readonly remaining:number;readonly chain:number}
export const initialEveInteraction=():EveInteraction=>({count:0,remaining:0,chain:0});
export function tapEve(s:EveInteraction):EveInteraction{return {count:s.chain>0?Math.min(6,s.count+1):1,remaining:1800,chain:3500};}
export function tickEveInteraction(s:EveInteraction,delta:number):EveInteraction{
 const dt=Number.isFinite(delta)?Math.max(0,Math.min(100,delta)):0;
 return {count:s.count,remaining:Math.max(0,s.remaining-dt),chain:Math.max(0,s.chain-dt)};
}
export function eveEmotion(s:EveInteraction,danger?:'alert'|'attack',functional:EveFunction='none',natural?:EveExpression):{functionState:EveFunction;expression?:EveExpression}{
 if(danger)return {functionState:'alert'};
 if(functional!=='none')return {functionState:functional};
 if(s.remaining>0)return {functionState:'interact',expression:s.count<=2?'happy':s.count<=4?'confused':'focus'};
 return {functionState:'none',expression:natural};
}
/** Published normalized canvas hit area; DOM input and scene inspection share one boundary. */
export function eveHit(area:string|undefined,x:number,y:number):boolean{
 if(!area)return false;
 const parts=area.split(',');
 if(parts.length!==4||parts.some(part=>part.trim()===''))return false;
 const [cx,cy,rx,ry]=parts.map(Number);
 if(cx===undefined||cy===undefined||rx===undefined||ry===undefined)return false;
 return [cx,cy,rx,ry,x,y].every(Number.isFinite)&&rx>0&&ry>0&&((x-cx)/rx)**2+((y-cy)/ry)**2<=1;
}
