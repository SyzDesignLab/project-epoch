/** Visual state only. Never decides game actions, scan range, or loot. */
export const EVE_VIEWS=['front','side','back','three-quarter'] as const;
export const EVE_MOTIONS=['idle','move','boost','turn','sleep'] as const;
export const EVE_FUNCTIONS=['none','notice','scan','analyze','alert','interact'] as const;
export const EVE_EXPRESSIONS=['normal','happy','focus','scan','confused','alert','surprised','blink','sleep'] as const;
export type EveView=typeof EVE_VIEWS[number];
export type EveMotion=typeof EVE_MOTIONS[number];
export type EveFunction=typeof EVE_FUNCTIONS[number];
export type EveExpression=typeof EVE_EXPRESSIONS[number];
export interface EveInput{motion:EveMotion;functionState:EveFunction;expression?:EveExpression;direction:number;speed:number;scanProgress?:number;danger?:'alert'|'attack'}
export interface EveTuning{height:number;spin:number;intensity:number;quality:number}
export const EVE_TUNING:EveTuning={height:1,spin:1,intensity:1,quality:1};
export interface EveAnimation{time:number;phase:number;tilt:number;ringTilt:number;gaze:number;deploy:number;sleep:number;energy:number;motion:EveMotion;functionState:EveFunction;expression:EveExpression;previous:EveExpression;transition:number;blink:number;speed:number;danger:'alert'|'attack'|undefined}
export const clamp01=(n:number)=>Math.max(0,Math.min(1,n));
const approach=(a:number,b:number,dt:number,rate:number)=>a+(b-a)*(1-Math.exp(-dt*rate));
export function initialEveAnimation():EveAnimation{return {time:0,phase:0,tilt:0,ringTilt:0,gaze:0,deploy:0,sleep:0,energy:1,motion:'idle',functionState:'none',expression:'normal',previous:'normal',transition:1,blink:1,speed:0,danger:undefined};}
export function advanceEveAnimation(a:EveAnimation,input:EveInput,deltaMs:number,tuning:EveTuning=EVE_TUNING):EveAnimation{
 const dt=Math.max(0,Math.min(100,Number.isFinite(deltaMs)?deltaMs:0))/1000;
 const time=a.time+dt,active=input.functionState!=='none',sleep=approach(a.sleep,input.motion==='sleep'&&!active?1:0,dt,3.8);
 const speed=approach(a.speed,clamp01(input.speed),dt,7);
 const direction=Math.max(-1,Math.min(1,input.direction));
 const idleLook=input.motion==='idle'&&!active?Math.sin(time*.68)*.24:0;
 const gaze=approach(a.gaze,direction+idleLook,dt,15);
 const tilt=approach(a.tilt,direction*(input.motion==='boost'?.30:input.motion==='move'?.15:input.motion==='turn'?.19:.045)+Math.sin(time*.7)*.025,dt,7);
 const ringTilt=approach(a.ringTilt,tilt*.85+direction*.08,dt,3.5);
 const p=input.scanProgress;
 const scanDeploy=p===undefined?1:clamp01(Math.min(p/.18,(1-p)/.14));
 const targetDeploy=input.functionState==='scan'?scanDeploy:input.functionState==='notice'?.45:input.functionState==='analyze'?.25:0;
 const deploy=approach(a.deploy,targetDeploy,dt,10);
 const angularSpeed=(.42+speed*.9+(input.motion==='boost'?1.3:0)+(active?1:0))*(1-sleep)*tuning.spin;
 const expression=input.expression??(input.functionState==='alert'?'alert':input.functionState==='scan'?'scan':input.functionState==='analyze'||input.functionState==='notice'?'focus':input.functionState==='interact'?'happy':input.motion==='sleep'?'sleep':'normal');
 const changed=expression!==a.expression;
 const blinkAt=time%5.8;
 const blink=expression==='sleep'?1:blinkAt<.15&&time>1?Math.max(.07,Math.abs(blinkAt-.075)/.075):1;
 const energy=approach(a.energy,(input.motion==='boost'?1.35:1)*(1-sleep*.82)*(input.functionState==='alert'?1.2:1),dt,6);
 return {time,phase:(a.phase+dt*angularSpeed)%(Math.PI*2),tilt,ringTilt,gaze,deploy,sleep,energy,motion:input.motion,functionState:input.functionState,expression,previous:changed?a.expression:a.previous,transition:changed?0:clamp01(a.transition+dt*7),blink,speed,danger:input.danger};
}

/** Vertical offset in the shared 256px art coordinate system. */
export function eveBodyLift(a:EveAnimation,t:EveTuning=EVE_TUNING):number{return (Math.sin(a.time*2.8)*4-6*a.speed)*t.height+22*a.sleep;}
