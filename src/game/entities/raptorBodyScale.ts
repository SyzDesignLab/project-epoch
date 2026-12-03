/** Measure the painted lower body, not the transparent cell or extended tail.
 * A single robust median scale is shared by every battle pose. */
export function lowerBodyMetric(data:Uint8ClampedArray,width:number,height:number):number{
 let top=height,bottom=-1;
 for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(data[(y*width+x)*4+3]!>64){top=Math.min(top,y);bottom=y;}
 if(bottom<top)return 0;
 const cutoff=top+Math.floor((bottom-top+1)*.48);
 let area=0;
 for(let y=cutoff;y<=bottom;y++)for(let x=0;x<width;x++)if(data[(y*width+x)*4+3]!>64)area++;
 return Math.sqrt(area);
}
export function medianBodyMetric(values:readonly number[]):number{
 const sorted=values.filter(v=>Number.isFinite(v)&&v>0).sort((a,b)=>a-b);
 const mid=Math.floor(sorted.length/2);
 return sorted.length?(sorted[mid]!+sorted[Math.floor((sorted.length-1)/2)]!)/2:0;
}
export function matchedCombatWorldSize(alertMetrics:readonly number[],alertCell:number,alertWorld:number,combatMetrics:readonly number[],combatCell:number):number|undefined{
 const ref=medianBodyMetric(alertMetrics),source=medianBodyMetric(combatMetrics);
 if(!ref||!source||alertCell<=0||combatCell<=0||alertWorld<=0)return undefined;
 const result=alertWorld/alertCell*ref/source*combatCell;
 return Number.isFinite(result)&&result>0?result:undefined;
}
