import type {WorldPoint} from '../config/dimensions';
import {tailAimRow} from './raptorTailSweep';

/** The lab scrubs exact atlas indices. Combat timing remains simulation-owned. */
const FRAME_MS=125;
function boundedFrame(index:number,count:number,loop:boolean):number{
 return loop?((index%count)+count)%count:Math.max(0,Math.min(count-1,index));
}
export function labFrameIndex(elapsed:number,count:number,loop:boolean):number{
 return boundedFrame(Math.floor(elapsed/FRAME_MS),count,loop);
}
export function advanceLabElapsed(elapsed:number,delta:number,step:number,count:number,loop:boolean):number{
 if(step!==0)return boundedFrame(labFrameIndex(elapsed,count,loop)+step,count,loop)*FRAME_MS;
 const next=elapsed+Math.max(0,delta);
 return loop?next%(count*FRAME_MS):Math.min(next,(count-1)*FRAME_MS);
}
/** Do not round-trip integer frames through floating-point windup durations. */
export function labTailFrame(aim:WorldPoint,index:number):number{
 return tailAimRow(aim)*12+index;
}
