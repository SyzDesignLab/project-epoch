/** A separate deterministic quantity channel, so rolling loot never changes map placement. */
export function resourceYield(seed:number,index:number,maximum:number):number{
 if(!Number.isSafeInteger(maximum)||maximum<1)throw new Error('Invalid resource maximum');
 let value=(seed^Math.imul(index+1,0x9e3779b9))>>>0;
 value=Math.imul(value^(value>>>16),0x7feb352d);
 value=Math.imul(value^(value>>>15),0x846ca68b);
 value=(value^(value>>>16))>>>0;
 return 1+Math.floor(value/4294967296*maximum);
}
