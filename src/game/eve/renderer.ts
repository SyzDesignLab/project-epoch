import {EVE_WHITE,allEveLayers,type EveLayers} from './skin';
import {EVE_TUNING,type EveAnimation,type EveExpression,type EveTuning,type EveView} from './animation';
const paths=new Map<string,Path2D>();
function shape(c:CanvasRenderingContext2D,d:string,fill:string,stroke?:string,width=1.1){
 let p=paths.get(d);if(!p){p=new Path2D(d);paths.set(d,p);}
 c.fillStyle=fill;c.fill(p);
 if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.stroke(p);}
}
function oval(c:CanvasRenderingContext2D,x:number,y:number,rx:number,ry:number,fill:string,stroke?:string,width=1){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();
 if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
}
function line(c:CanvasRenderingContext2D,d:string,color:string,width=1){
 let p=paths.get(d);if(!p){p=new Path2D(d);paths.set(d,p);}
 c.strokeStyle=color;c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.stroke(p);
}
const outline='M128 60 C158 59 185 81 188 113 C193 146 168 176 139 179 C105 186 75 167 70 139 C60 108 78 75 105 64 Q118 60 128 60 Z';
const eyeGeometry=(view:EveView)=>view==='front'?{x:128,y:119,rx:36,ry:37}:view==='side'?{x:169,y:119,rx:13,ry:34}:view==='back'?{x:128,y:137,rx:12,ry:12}:{x:144,y:120,rx:31,ry:36};
const rgb=(hex:string,alpha:number)=>'rgba('+parseInt(hex.slice(1,3),16)+','+parseInt(hex.slice(3,5),16)+','+parseInt(hex.slice(5,7),16)+','+alpha+')';
/** One shared renderer. Static illustrated chassis is cached, dynamic layers are painted independently. */
export class EveRenderer{
 private chassis:HTMLCanvasElement|undefined;
 private cacheKey='';
 private readonly layers=allEveLayers();
 private staticBody(view:EveView,l:EveLayers){
  const key=view+':'+[l.body,l.armor,l.seams,l.panel].join(':');
  if(this.chassis&&key===this.cacheKey)return this.chassis;
  const canvas=this.chassis??document.createElement('canvas');canvas.width=256;canvas.height=256;
  const c=canvas.getContext('2d');if(!c)throw Error('EVE canvas unavailable');
  const p=EVE_WHITE.palette;
  if(l.body){
   shape(c,outline,p.middle,p.outline,2.3);
   c.save();c.clip(new Path2D(outline));
   shape(c,'M53 130 Q82 160 111 165 Q156 178 193 127 L200 201 L56 201 Z',p.shadow);
   shape(c,'M59 112 Q84 73 124 64 Q166 63 187 98 Q161 80 133 88 Q92 95 77 139 L61 137 Z',p.ivory);
   shape(c,'M75 111 Q88 80 118 72 Q139 68 151 76 L143 82 Q109 84 87 112 L82 134 Z',p.light);
   shape(c,'M76 145 Q100 171 136 170 L163 159 Q155 181 122 186 L87 177 Z','#b2afb3');
   shape(c,'M157 70 Q184 87 190 121 L179 145 L173 105 Z','#b7b3ba');
   // Fixed dry-brush flecks: no per-frame noise or random shimmer.
   let seed=5417;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
   for(let i=0;i<620;i++){
    const x=65+rand()*130,y=60+rand()*125,w=.7+rand()*3.5;
    c.fillStyle=i%3===0?'rgba(89,78,82,.07)':i%3===1?'rgba(255,255,242,.22)':'rgba(125,116,116,.045)';
    c.fillRect(x,y,w,.5+rand()*1.7);
   }
   c.restore();
  }
  if(l.armor){
   shape(c,'M80 88 Q99 63 127 63 Q153 62 170 80 L161 95 Q135 86 108 93 L89 105 Z','#e8e2d8',p.outline,1.15);
   shape(c,'M76 119 L89 109 L96 139 L88 157 Q76 145 73 131 Z','#c5c1c2',p.outline,.9);
   shape(c,'M96 162 Q116 173 139 171 L150 157 L173 151 L164 168 Q134 185 110 176 Z','#d8cfc8',p.outline,1.1);
   shape(c,'M90 89 Q107 69 127 69 Q143 68 151 74 L134 76 L106 83 Z','#f7f2e5');
   shape(c,'M99 163 Q122 176 140 169 L136 175 L116 176 Z','#f3ece0');
  }
  if(l.seams){
   line(c,'M90 104 L83 111 L87 127 M96 139 L91 147 M105 94 L101 87 M160 94 L167 87 M150 157 L145 166 M108 174 L106 169',p.outline,1.8);
   line(c,'M100 84 Q118 78 132 80 M83 134 L88 145 M155 172 L165 165','#faf3e6',1);
   shape(c,'M105 77 l12 -3 l2 3 l-12 3 Z','#596971');
   shape(c,'M107 77 l8 -2 l1 1 l-8 2 Z','#9ce8ed');
   shape(c,'M90 151 l4 5 l-2 4 l-4 -5 Z','#54636a');
  }
  if(l.panel){
   const g=eyeGeometry(view);
   oval(c,g.x,g.y,g.rx+4,g.ry+3,'#6d7074',p.outline,1.6);
   oval(c,g.x,g.y+1,g.rx,g.ry,p.panel,p.panelEdge,1.6);
   oval(c,g.x,g.y,g.rx*.85,g.ry*.87,'#142c38','#344b55',1.1);
   c.save();c.translate(g.x,g.y);c.scale(g.rx/36,g.ry/37);
   shape(c,'M-29 -10 Q-22 -33 5 -31 L21 -24 Q-8 -24 -24 -8 Z','#2f424d');
   line(c,'M-29 5 Q-25 25 -5 30','#536773',1.3);
   line(c,'M12 28 Q26 24 30 10','#223944',1.6);
   for(let i=0;i<12;i++){
    const a=i*Math.PI/6;c.save();c.rotate(a);c.fillStyle=i%3===0?'#638b94':'#2f4751';c.fillRect(-.8,-31,1.6,3);c.restore();
   }c.restore();
  }
  this.chassis=canvas;this.cacheKey=key;return canvas;
 }
 private ring(c:CanvasRenderingContext2D,a:EveAnimation,l:EveLayers,front:boolean,color:string,t:EveTuning){
  if(!(front?l.ringFront:l.ringBack))return;
  c.save();c.translate(128,132);c.rotate(a.ringTilt+.13*Math.sin(a.phase));
  const rx=78+16*a.deploy-12*a.sleep,ry=23+8*a.deploy-8*a.sleep+3*Math.cos(a.phase);
  const start=front?0:Math.PI,end=front?Math.PI:Math.PI*2;
  // Filled mechanical band, not an outline circle; rear half is drawn before the chassis.
  c.beginPath();c.ellipse(0,0,rx,ry+5,0,start,end);c.ellipse(0,0,rx-12,ry-3,0,end,start,true);c.closePath();
  c.fillStyle=front?'#bcb7b3':'#989ba1';c.fill();c.strokeStyle='#384650';c.lineWidth=1.5;c.stroke();
  c.beginPath();c.ellipse(0,-2,rx-2,ry+2,0,start,end);c.strokeStyle='#eee8df';c.lineWidth=4;c.stroke();
  for(let i=0;i<5;i++){
   const at=(a.phase*.55+i*Math.PI/2.5)%(Math.PI*2);
   if(at<start+.06||at>end-.06)continue;
   const x=Math.cos(at)*(rx-5),y=Math.sin(at)*ry;
   c.save();c.translate(x,y);c.rotate(Math.atan2(ry*Math.cos(at),-rx*Math.sin(at)));c.fillStyle='#64717a';c.fillRect(-1,-4,2,8);
   c.fillStyle='#f8f0df';c.fillRect(1,-3,1.5,6);c.restore();
  }
  if(l.ringEnergy){
   c.beginPath();c.ellipse(0,0,rx-6,ry-.5,0,start+.07,end-.07);c.strokeStyle=rgb(color,Math.min(.85,a.energy*t.intensity*.64));c.lineWidth=1.7;c.stroke();
   c.beginPath();c.ellipse(0,0,rx-6,ry-.5,0,start+.2,end-.25);c.strokeStyle=rgb(color,.10*a.energy);c.lineWidth=5;c.stroke();
  }
  c.restore();
 }
 private expression(c:CanvasRenderingContext2D,m:EveExpression,a:EveAnimation,color:string,glow:boolean,t:EveTuning){
  c.save();c.translate(a.gaze*4,m==='confused'?-2:0);c.scale(1,m==='blink'||m==='sleep'?1:a.blink);
  const light= Math.min(1,a.energy*t.intensity*(.85+.15*Math.sin(a.time*2.3)));
  const stroke=rgb(color,light);
  if(glow)oval(c,0,0,m==='surprised'?22:17,14,rgb(color,.075*light));
  c.strokeStyle=stroke;c.fillStyle=stroke;c.lineWidth=2.5;c.lineCap='round';
  if(m==='happy'){c.beginPath();c.moveTo(-11,3);c.quadraticCurveTo(0,-15,11,3);c.stroke();}
  else if(m==='annoyed'){c.beginPath();c.moveTo(-12,-4);c.quadraticCurveTo(0,5,12,-4);c.stroke();c.beginPath();c.moveTo(-8,6);c.lineTo(8,6);c.stroke();}
  else if(m==='blink'||m==='sleep'){c.beginPath();c.moveTo(-10,0);c.lineTo(10,0);c.stroke();}
  else if(m==='alert'){c.beginPath();c.moveTo(0,-13);c.lineTo(12,9);c.lineTo(-12,9);c.closePath();c.stroke();c.fillRect(-1,-5,2,8);oval(c,0,5,1.3,1.3,stroke);}
  else{
   const r=m==='surprised'?12:m==='focus'?4:m==='confused'?7:8;
   if(m==='scan'){
    c.save();c.rotate(a.phase*2);for(let i=0;i<6;i++){c.beginPath();c.arc(0,0,16,i*Math.PI/3,i*Math.PI/3+.58);c.stroke();}c.restore();
   }else{c.beginPath();c.ellipse(0,0,r+7,m==='focus'?7:r+6,0,0,Math.PI*2);c.strokeStyle=rgb(color,.38*light);c.lineWidth=1.4;c.stroke();}
   oval(c,0,0,r,m==='focus'?3:r,stroke);oval(c,-1.7,-2.3,r*.48,r*.45,'rgba(239,255,255,.88)');
  }
  c.restore();
 }
 draw(c:CanvasRenderingContext2D,a:EveAnimation,view:EveView='three-quarter',l:EveLayers=this.layers,t:EveTuning=EVE_TUNING){
  const w=c.canvas.width,h=c.canvas.height;c.clearRect(0,0,w,h);c.save();c.scale(w/256,h/256);
  const color=a.functionState==='alert'?(a.danger==='alert'?EVE_WHITE.palette.alert:EVE_WHITE.palette.attack):EVE_WHITE.palette.core;
  const lift=(Math.sin(a.time*2.8)*4-6*a.speed)*t.height+22*a.sleep;
  if(l.shadow){const alpha=.22+.12*a.sleep;oval(c,128,213,22+9*a.sleep-Math.sin(a.time*2.8)*2,5+2*a.sleep,'rgba(8,23,29,'+alpha+')');}
  c.translate(0,lift);c.translate(128,120);c.rotate(a.tilt);c.translate(-128,-120);
  this.ring(c,a,l,false,color,t);
  c.drawImage(this.staticBody(view,l),0,0);
  if(l.eye&&l.panel){
   const g=eyeGeometry(view);c.save();c.translate(g.x,g.y);c.scale(g.rx/36,g.ry/37);
   if(view==='back'){oval(c,0,0,12,12,color);}
   else{
    if(a.transition<1){c.save();c.globalAlpha=1-a.transition;this.expression(c,a.previous,a,color,l.glow,t);c.restore();}
    c.save();c.globalAlpha=a.transition;this.expression(c,a.expression,a,color,l.glow,t);c.restore();
   }c.restore();
  }
  this.ring(c,a,l,true,color,t);
  if(l.particles&&a.functionState!=='none'&&t.quality>.4){
   for(let i=0;i<6;i++){
    const angle=a.phase*1.7+i*Math.PI/3,r=66+12*a.deploy;
    c.fillStyle=rgb(color,.25+.20*Math.sin(a.time*2+i)**2);
    c.fillRect(128+Math.cos(angle)*r-1,120+Math.sin(angle)*r*.68-1,2,2);
   }
  }
  if(l.hologram&&a.functionState==='scan'){
   c.beginPath();c.ellipse(128,190,42+24*a.deploy,10+5*a.deploy,0,0,Math.PI*2);c.strokeStyle=rgb(color,.16*a.deploy);c.lineWidth=1;c.stroke();
  }
  c.restore();
 }
}
