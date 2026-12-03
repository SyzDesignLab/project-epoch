import type {EveExpression,EveFunction} from './animation';
export const EVE_REACTION_MS=1800;
export const EVE_TAP_WINDOW_MS=3500;
export interface EveReaction{taps:number;remaining:number;window:number}
export const initialEveReaction=():EveReaction=>({taps:0,remaining:0,window:0});
/** Simulated time, no timeouts or React updates. Danger/scan never accept new taps. */
export function stepEveReaction(previous:EveReaction,elapsed:number,taps:number,blocked:boolean):EveReaction{
 const dt=Number.isFinite(elapsed)?Math.max(0,Math.min(100,elapsed)):0;
 const window=Math.max(0,previous.window-dt),remaining=Math.max(0,previous.remaining-dt);
 const count=window>0?previous.taps:0;
 if(blocked||!Number.isFinite(taps)||taps<1)return {taps:count,remaining,window};
 return {taps:Math.min(5,count+Math.floor(taps)),remaining:EVE_REACTION_MS,window:EVE_TAP_WINDOW_MS};
}
export function eveReactionExpression(reaction:EveReaction):EveExpression|undefined{
 if(reaction.remaining<=0)return undefined;
 return reaction.taps>=5?'annoyed':reaction.taps>=3?'confused':'happy';
}
export function eveEmotionPriority(danger:boolean,functionState:EveFunction,reaction:EveReaction):{functionState:EveFunction;expression?:EveExpression}{
 if(danger||functionState==='alert')return {functionState:'alert'};
 if(functionState==='scan'||functionState==='notice'||functionState==='analyze')return {functionState};
 const expression=eveReactionExpression(reaction);
 return expression?{functionState:'interact',expression}:{functionState};
}
/** Normalized visible canvas geometry. Radius is expressed relative to width. */
export function eveTapHit(region:{x?:string;y?:string;r?:string},point:{x:number;y:number},aspect:number):boolean{
 if(!region.x||!region.y||!region.r||!Number.isFinite(aspect)||aspect<=0)return false;
 const x=Number(region.x),y=Number(region.y),r=Number(region.r);
 if(![x,y,r,point.x,point.y].every(Number.isFinite)||r<=0)return false;
 return Math.hypot(point.x-x,(point.y-y)/aspect)<=r;
}
