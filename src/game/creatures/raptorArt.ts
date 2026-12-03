/** Atlas columns N, NE, W, SW, S. Mirroring never changes the ground anchor.
 * Rows: neutral, step A, step B, breath in/out, head glance A/B, blink.
 * Art and frame selection do not define collision or combat ranges.
 */
import type {WorldPoint} from '../config/dimensions';
import type {EnemyMode} from '../systems/enemyAI';
export const RAPTOR_ART={
 key:'creature.raptor.basic',
 path:'assets/sprites/creatures/raptor/raptor-basic.webp',
 frameWidth:200,frameHeight:168,columns:5,rows:8,
 displayWidth:80,displayHeight:67.2,anchorX:.5,anchorY:155/168,
 footOffset:6,walkFrameDistance:7,fastFrameDistance:10,
} as const;
export const RAPTOR_DIRECTIONS=['E','SE','S','SW','W','NW','N','NE'] as const;
export type RaptorDirection=typeof RAPTOR_DIRECTIONS[number];
const artDirections:Record<RaptorDirection,{column:number;flip:boolean}>={
 N:{column:0,flip:false},NE:{column:1,flip:false},NW:{column:1,flip:true},
 W:{column:2,flip:false},E:{column:2,flip:true},
 SW:{column:3,flip:false},SE:{column:3,flip:true},S:{column:4,flip:false},
};
export function raptorDirection(delta:WorldPoint,previous:RaptorDirection):RaptorDirection{
 if(Math.hypot(delta.x,delta.y)<.04)return previous;
 const angle=Math.atan2(delta.y,delta.x),sector=Math.PI/4;
 const index=RAPTOR_DIRECTIONS.indexOf(previous);
 const offset=Math.atan2(Math.sin(angle-index*sector),Math.cos(angle-index*sector));
 // Extra seven degrees on sector edges avoids jitter during small corrections.
 if(Math.abs(offset)<=Math.PI/8+7*Math.PI/180)return previous;
 return RAPTOR_DIRECTIONS[(Math.round(angle/sector)+8)%8]!;
}
export interface RaptorVisual{direction:RaptorDirection;distance:number;idleMs:number;observeMs:number;observing:boolean;frame:number;flip:boolean;motion:'idle'|'walk'|'observe'|'fast-placeholder'}
export function initialRaptorVisual(seed:number):RaptorVisual{
 return {direction:'SW',distance:0,idleMs:(seed>>>0)%4500,observeMs:0,observing:false,frame:3,flip:false,motion:'idle'};
}
export function raptorFrame(direction:RaptorDirection,row:number){
 const entry=artDirections[direction];return {frame:row*RAPTOR_ART.columns+entry.column,flip:entry.flip};
}
export function advanceRaptorVisual(previous:RaptorVisual,delta:WorldPoint,elapsed:number,mode:EnemyMode,observeLeft=0):RaptorVisual{
 const dt=Number.isFinite(elapsed)?Math.max(0,Math.min(100,elapsed)):0;
 const distance=Math.hypot(delta.x,delta.y),moving=distance>.04&&mode!=='defeated';
 const direction=moving?raptorDirection(delta,previous.direction):previous.direction;
 const observing=!moving&&mode==='patrol'&&observeLeft>0;
 const observeMs=observing?(previous.observing?previous.observeMs:0)+dt:0;
 const idleMs=previous.idleMs+dt;
 const stepDistance=mode==='chase'?RAPTOR_ART.fastFrameDistance:RAPTOR_ART.walkFrameDistance;
 const travel=moving?(previous.distance+distance)%(stepDistance*4):0;
 let row:number;
 if(moving)row=[1,0,2,0][Math.floor(travel/stepDistance)%4]!;
 else if(observing)row=[0,5,0,6,0][Math.min(4,Math.floor(observeMs/260))]!;
 else row=idleMs%5800<120&&idleMs>1000?7:[0,3,0,4][Math.floor(idleMs/500)%4]!;
 return {direction,distance:travel,idleMs,observing,observeMs,...raptorFrame(direction,row),motion:moving?(mode==='chase'?'fast-placeholder':'walk'):observing?'observe':'idle'};
}
