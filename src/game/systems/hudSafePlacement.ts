export interface ScreenRect {x:number;y:number;width:number;height:number}
export interface ScreenPoint {x:number;y:number}
export function overlaps(a:ScreenRect,b:ScreenRect,gap=0):boolean{
 return a.x<b.x+b.width+gap-1e-6&&a.x+a.width+gap>b.x+1e-6&&a.y<b.y+b.height+gap-1e-6&&a.y+a.height+gap>b.y+1e-6;
}
/** Nearest valid card position: examine preferred above anchor and obstacle
 * edges. Never shrink a card or cover a protected rectangle. */
export function safeCardPosition(view:ScreenRect,size:{width:number;height:number},anchor:ScreenPoint,blocked:readonly ScreenRect[],gap=4):ScreenPoint|undefined{
 const w=size.width,h=size.height;
 const minX=view.x+gap,maxX=view.x+view.width-w-gap,minY=view.y+gap,maxY=view.y+view.height-h-gap;
 if(![w,h,anchor.x,anchor.y,minX,maxX,minY,maxY].every(Number.isFinite)||w<=0||h<=0||minX>maxX||minY>maxY)return undefined;
 const preferred={x:anchor.x-w/2,y:anchor.y-h-gap};
 const clamp=(v:number,min:number,max:number)=>Math.min(max,Math.max(min,v));
 const relevant=blocked.filter(b=>overlaps(view,b,gap));
 const xs=[preferred.x,minX,maxX,anchor.x+gap,anchor.x-w-gap],ys=[preferred.y,minY,maxY,anchor.y+gap];
 for(const b of relevant){xs.push(b.x-w-gap,b.x+b.width+gap);ys.push(b.y-h-gap,b.y+b.height+gap);}
 let best:ScreenPoint|undefined,score=Infinity;
 for(const x of new Set(xs.map(x=>clamp(x,minX,maxX))))for(const y of new Set(ys.map(y=>clamp(y,minY,maxY)))){
  const cost=(x-preferred.x)**2+(y-preferred.y)**2;
  if(cost>=score)continue;
  const card={x,y,width:w,height:h};
  if(relevant.some(b=>overlaps(card,b,gap)))continue;
  best={x,y};score=cost;
 }
 return best;
}
