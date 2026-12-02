/** Adaptive visual-only cadence. Keep gameplay and pose updates on every scene tick. */
export interface EveRenderCadence {
 readonly elapsed:number;
 readonly frameAverage:number;
 readonly frames:number;
}
export function initialEveRenderCadence():EveRenderCadence {
 return {elapsed:0,frameAverage:16.7,frames:0};
}
export function stepEveRenderCadence(previous:EveRenderCadence,wallMs:number,force=false):{state:EveRenderCadence;draw:boolean}{
 const dt=Number.isFinite(wallMs)?Math.max(0,Math.min(1000,wallMs)):0;
 const frameAverage=previous.frameAverage*.8+dt*.2;
 const slow=Math.max(dt,frameAverage);
 const interval=slow>85?200:slow>45?100:1000/30;
 const minFrames=slow>45?3:1;
 const elapsed=previous.elapsed+dt,frames=previous.frames+1;
 const draw=force||(elapsed>=interval&&frames>=minFrames);
 return {draw,state:{elapsed:draw?0:elapsed,frames:draw?0:frames,frameAverage}};
}
