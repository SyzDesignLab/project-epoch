import {useEffect,useRef,useState} from 'react';
import Phaser from 'phaser';
import {RaptorMasterCandidatePanel} from './RaptorMasterCandidatePanel';
import {RAPTOR_ATLAS,preloadRaptorArt,hasRaptorArt,raptorMirror} from '../game/entities/raptorAtlas';
import {RAPTOR_ALERT_ATLAS,preloadRaptorAlert,prepareRaptorAlert,hasRaptorAlert} from '../game/entities/raptorAlertAtlas';
import {RAPTOR_COMBAT_PACKED_KEY,preloadRaptorCombat,prepareRaptorCombat,hasRaptorCombat,combatTextureKey} from '../game/entities/raptorCombatAtlas';
import {TAIL_SWEEP_KEY,tailAimMirror} from '../game/entities/raptorTailSweep';
import {advanceLabElapsed,labFrameIndex,labTailFrame} from '../game/entities/raptorLabPlayback';
import {applyRaptorSprite} from '../game/entities/raptorSpriteRegistration';
import {RAPTOR_SIZE_STANDARD as SIZE,type RaptorSizeFamily} from '../game/entities/raptorSizeStandard';
import {CREATURE_DIRECTIONS,type CreatureDirection} from '../game/entities/creatureMotion';
import {creatureHudAnchors} from '../game/entities/creaturePresentation';
import {primitiveEnemy} from '../data/enemies';
import {assetUrl,terrainAssets} from '../data/assets';
const motions=['idle','walk','look','alert-start','alert','threat','run','bite','tail','hurt'] as const;
type Motion=typeof motions[number];
const counts:Record<Motion,number>={idle:4,walk:8,look:4,'alert-start':8,alert:4,threat:4,run:4,bite:4,tail:12,hurt:4};
type Controls={motion:Motion;direction:CreatureDirection;playing:boolean;loop:boolean;speed:number;step:number;guides:boolean;background:string;actual:boolean};
export function RaptorLabPage(){
 const host=useRef<HTMLDivElement>(null);
 const [controls,setControls]=useState<Controls>({motion:'run',direction:'SW',playing:true,loop:true,speed:1,step:0,guides:true,background:'forest',actual:true});
 const latest=useRef(controls);
 const [status,setStatus]=useState('載入正式圖集…');
 const [frameLabel,setFrameLabel]=useState('—');
 useEffect(()=>{latest.current=controls;},[controls]);
 useEffect(()=>{
  if(!host.current)return;
  const parent=host.current;let active=true,elapsed=0,lastStep=0,lastMotion:Motion|undefined,lastFrame=-1;
  let sprites:Phaser.GameObjects.Sprite[]=[];
  let guides:Phaser.GameObjects.Graphics|undefined,forest:Phaser.GameObjects.Image|undefined;
  const positions=[{x:135,y:245},{x:400,y:245},{x:665,y:245}];
  const scene:Phaser.Types.Scenes.SettingsConfig&{preload:()=>void;create:()=>void;update:(time:number,delta:number)=>void}={
   key:'raptor-lab',
   preload:function(this:Phaser.Scene){
    preloadRaptorArt(this);preloadRaptorAlert(this);preloadRaptorCombat(this);
    const terrain=terrainAssets[0];if(terrain)this.load.image('lab.forest',assetUrl(terrain));
   },
   create:function(this:Phaser.Scene){
    prepareRaptorAlert(this);prepareRaptorCombat(this);
    if(!hasRaptorArt(this)||!hasRaptorAlert(this)||!hasRaptorCombat(this)){if(active)setStatus('素材載入失敗');return;}
    if(this.textures.exists('lab.forest'))forest=this.add.image(400,225,'lab.forest').setDisplaySize(800,450);
    guides=this.add.graphics();
    sprites=positions.map(p=>this.add.sprite(p.x,p.y+primitiveEnemy.radius*SIZE.footGroundRadiusFactor,RAPTOR_ATLAS.key,0));
    guides.setDepth(5);
    this.game.canvas.dataset.raptorLab='ready';
    if(active)setStatus('已載入既有遊戲素材；目前只有 SW 原畫與左右鏡像替代，尚無八方向獨立 Master。');
   },
   update:function(this:Phaser.Scene,_time:number,delta:number){
    if(sprites.length!==3||!guides)return;
    const v=latest.current,count=counts[v.motion];
    if(lastMotion!==v.motion){elapsed=0;lastStep=v.step;lastMotion=v.motion;lastFrame=-1;}
    elapsed=advanceLabElapsed(elapsed,v.playing?Math.min(delta,100)*v.speed:0,v.step-lastStep,count,v.loop);
    lastStep=v.step;
    const i=labFrameIndex(elapsed,count,v.loop);
    const mirrored=raptorMirror(v.direction,false);
    applyRaptorSprite(sprites[0]!,RAPTOR_ATLAS.key,Math.floor(elapsed/500)%4,'basic',mirrored);
    applyRaptorSprite(sprites[1]!,RAPTOR_ALERT_ATLAS.key,8+Math.floor(elapsed/250)%4,'alert',mirrored);
    let key:string=RAPTOR_ATLAS.key, family:RaptorSizeFamily='basic',frame=i,flip=mirrored;
    if(v.motion==='walk')frame=i+4;
    else if(v.motion==='look')frame=i+12;
    else if(v.motion==='alert-start'||v.motion==='alert'||v.motion==='threat'){
     key=RAPTOR_ALERT_ATLAS.key;family='alert';frame=i+(v.motion==='alert-start'?0:v.motion==='alert'?8:12);
    }else if(v.motion==='run'||v.motion==='bite'||v.motion==='tail'||v.motion==='hurt'){
     key=combatTextureKey(this);family=key===RAPTOR_COMBAT_PACKED_KEY?'combat-packed':'combat-square';
     frame=i+(v.motion==='run'?0:v.motion==='bite'?4:v.motion==='tail'?8:12);
     if(v.motion==='tail'){
      const angle=CREATURE_DIRECTIONS.indexOf(v.direction)*Math.PI/4,aim={x:Math.cos(angle),y:Math.sin(angle)};
      if(this.textures.exists(TAIL_SWEEP_KEY)){key=TAIL_SWEEP_KEY;family='tail';flip=tailAimMirror(aim);
       frame=labTailFrame(aim,i);
      }else frame=8+Math.min(3,Math.floor(i/3));
     }
    }
    applyRaptorSprite(sprites[2]!,key,frame,family,flip);
    const zoom=v.actual?1:1.6;
    for(const sprite of sprites){sprite.setDisplaySize(sprite.displayWidth*zoom,sprite.displayHeight*zoom);}
    this.cameras.main.setBackgroundColor(v.background==='light'?'#f7f4eb':v.background==='transparent'?'rgba(0,0,0,0)':'#132a2a');
    forest?.setVisible(v.background==='forest');
    guides.clear();
    if(v.guides)for(const [n,p] of positions.entries()){
     const g=p.y+primitiveEnemy.radius*SIZE.footGroundRadiusFactor,anchor=creatureHudAnchors(p,primitiveEnemy.radius,true,n===2?flip:mirrored);
     guides.lineStyle(1,0x7fe8e8,.85).lineBetween(p.x-45,g,p.x+45,g);
     guides.strokeCircle(p.x,p.y,primitiveEnemy.radius);
     guides.lineStyle(1,0xfcae86,.9).strokeRect(p.x+(anchor.lock.x-p.x)*zoom-SIZE.lockSize*zoom/2,p.y+(anchor.lock.y-p.y)*zoom-SIZE.lockSize*zoom/2,SIZE.lockSize*zoom,SIZE.lockSize*zoom);
     guides.lineStyle(2,0xee8b98,1).lineBetween(p.x-28,p.y+SIZE.healthY,p.x+28,p.y+SIZE.healthY);
    }
    const canvas=this.game.canvas;
    canvas.dataset.raptorLabFrame=String(sprites[2]!.frame.name);canvas.dataset.raptorLabDirection=v.direction;
    canvas.dataset.raptorLabIndex=String(i);
    canvas.dataset.raptorLabSizes=JSON.stringify(sprites.map(s=>s.displayWidth/zoom));
    if(i!==lastFrame){lastFrame=i;if(active)setFrameLabel(String(i+1)+' / '+count);}
   }
  };
  const game=new Phaser.Game({type:Phaser.CANVAS,parent,width:800,height:450,transparent:true,scene,scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH}});
  return()=>{active=false;game.destroy(true);};
 },[]);
 const update=<K extends keyof Controls>(k:K,v:Controls[K])=>setControls(c=>({...c,[k]:v}));
 return <div className="page-stack" style={{maxWidth:1100,margin:'auto'}}>
  <div className="page-heading"><span className="eyebrow">DEV / RAPTOR / BATCH 00</span><h1>迅猛龍尺寸與動畫測試室</h1><p>{status}</p><p>警戒基準 {SIZE.alertWorld.toFixed(2)} 世界單位／256px 格；其他舊素材固定登錄，Batch 00 尺寸已驗收。</p></div>
  <div style={{display:'flex',flexWrap:'wrap',gap:12,alignItems:'center'}}>
   <label>方向 <select aria-label="方向" value={controls.direction} onChange={e=>update('direction',e.target.value as CreatureDirection)}>{CREATURE_DIRECTIONS.map(d=><option key={d}>{d}</option>)}</select></label>
   <label>動畫 <select aria-label="動畫" value={controls.motion} onChange={e=>update('motion',e.target.value as Motion)}>{motions.map(m=><option key={m}>{m}</option>)}</select></label>
   <button onClick={()=>update('playing',!controls.playing)}>{controls.playing?'暫停':'播放'}</button>
   <button onClick={()=>setControls(c=>({...c,playing:false,step:c.step-1}))}>上一幀</button><button onClick={()=>setControls(c=>({...c,playing:false,step:c.step+1}))}>下一幀</button>
   <label><input type="checkbox" checked={controls.loop} onChange={e=>update('loop',e.target.checked)}/>循環</label>
   <label>速度 <select value={controls.speed} onChange={e=>update('speed',Number(e.target.value))}><option value=".5">0.5×</option><option value="1">1×</option><option value="2">2×</option></select></label>
   <label>背景 <select value={controls.background} onChange={e=>update('background',e.target.value)}>{['forest','dark','light','transparent'].map(b=><option key={b}>{b}</option>)}</select></label>
   <label><input type="checkbox" checked={controls.guides} onChange={e=>update('guides',e.target.checked)}/>定位／碰撞／鎖框</label>
   <label><input type="checkbox" checked={controls.actual} onChange={e=>update('actual',e.target.checked)}/>遊戲尺寸</label>
   <output>幀 {frameLabel}</output>
  </div>
  <p data-testid="raptor-lab-source">選定方向 {controls.direction}：{controls.motion==='tail'?'既有程序化尾擊（非獨立八向原畫）':raptorMirror(controls.direction,false)?'SW 原畫鏡像（替代）':'SW 原畫（替代）'}。{controls.motion==='walk'?' 舊行走圖抬腳後踹問題已記錄，待 A02 重繪。':''}</p>
  <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',textAlign:'center',gap:4}}><strong>普通（既有）</strong><strong>警戒（唯一基準）</strong><strong>選定動作（既有）</strong></div>
  <div className="raptor-lab-preview" ref={host} style={{width:'100%',aspectRatio:'16/9',overflow:'hidden',background:controls.background==='transparent'?'transparent':undefined}}/>
  <p>青線：腳底與碰撞半徑17；橘框：固定身體鎖定區；粉線：血條高度。預覽使用實際載入貼圖及共同渲染函式，不會修改存檔。完整八方向原畫與新動畫尚未通過驗收。</p>
  <RaptorMasterCandidatePanel/>
 </div>;
}
