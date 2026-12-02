import {eveScanRadius,eveScanPhase} from '../../../game/systems/eve';
import {memo,useId,useMemo,useState} from 'react';
import type {PrimitiveMap} from '../../../game/maps/primitiveMap';
import type {CombatState} from '../../../game/systems/combat';
import {scannerGeometry,scannerHostiles,scannerHeading} from '../../../game/systems/scannerMap';
import {HUD_MARKER_COLORS,HUD_RANGE,radarPoint} from '../../../game/systems/hud';
import {HudArt} from './HudArt';

const WorldScan=memo(function WorldScan({map,overview=false}:{map:PrimitiveMap;overview?:boolean}){
 const {bounds,contours,obstacles,surface}=useMemo(()=>scannerGeometry(map),[map]);
 const clip=useId(),grid=useId(),shade=useId();
 const size=Math.max(bounds.width,bounds.height);
 const lineWidth=overview?size/1000:1;
 const boundary=bounds.circle?<circle cx={bounds.circle.center.x} cy={bounds.circle.center.y} r={bounds.circle.radius}/>:<rect width={bounds.width} height={bounds.height}/>;
 return <g className="scanner-world"><defs><clipPath id={clip}>{boundary}</clipPath><pattern id={grid} width="80" height="80" patternUnits="userSpaceOnUse"><path d="M80 0H0V80" fill="none" stroke="#1a6976" strokeWidth=".8"/></pattern><radialGradient id={shade}><stop stopColor="#0b2935"/><stop offset="1" stopColor="#04151f"/></radialGradient></defs>
 <g clipPath={'url(#'+clip+')'}><rect width={bounds.width} height={bounds.height} fill={'url(#'+shade+')'}/>
 {surface.map(p=><path key={p.index} className="scanner-surface" d={p.d} fill={['#0e6374','#117f89','#3a9ca4'][p.index]} opacity={[.16,.15,.12][p.index]}/>)}
 {contours.map(p=><path key={p.kind} className={'scanner-contour scanner-'+p.kind} d={p.d} fill="none" stroke={p.kind==='major'?'#6bffff':p.kind==='minor'?'#35b4c0':'#2e9aab'} strokeWidth={lineWidth*(p.kind==='major'?3.6:p.kind==='minor'?1.4:1)} strokeOpacity={p.kind==='major'?1:p.kind==='minor'?.64:.42} strokeLinecap="round" strokeLinejoin="round"/> )}
 <rect width={bounds.width} height={bounds.height} fill={'url(#'+grid+')'} opacity=".38"/>
 {obstacles.map((o,i)=><circle key={i} cx={o.x} cy={o.y} r={o.radius} fill="#071822" stroke="#70bec5" strokeWidth="3"/>)}</g>
 <g fill="none" stroke="#76f7fa" strokeWidth={overview?size*.004:5}>{boundary}</g></g>;
});
export function MiniMap({map,combat,open,disabled}:{map:PrimitiveMap;combat:CombatState;open:()=>void;disabled:boolean}){
 const [frameLoaded,setFrameLoaded]=useState(false);
 const heading=scannerHeading(combat.facing),clip=useId(),scale=44/HUD_RANGE.minimap;
 const enemies=scannerHostiles(map,combat);
 return <button type="button" className="hud-radar" aria-label="開啟地圖（M）" title="開啟地圖（M）" disabled={disabled} onClick={open}><HudArt name="minimap-frame" onLoad={()=>setFrameLoaded(true)}/><svg viewBox="0 0 100 100" role="img" aria-label="近距離掃描地圖，北方朝上">
 <defs><clipPath id={clip}><circle cx="50" cy="50" r="44"/></clipPath></defs>
 <g clipPath={'url(#'+clip+')'}><circle cx="50" cy="50" r="44" fill="#081e29"/>
 <g transform={'translate(50 50) scale('+scale+') translate('+(-combat.position.x)+' '+(-combat.position.y)+')'}><WorldScan map={map}/></g>
 <g className="scanner-rings">{[15,30,44].map(n=><circle key={n} cx="50" cy="50" r={n} fill="none" stroke="#65e6ed" strokeOpacity={n===44?.95:.42} strokeWidth={n===44?.9:.3}/>)}<path d="M6 50H94M50 6V94" stroke="#65e6ed" strokeOpacity=".45" strokeWidth=".3"/></g>
 {enemies.map(e=>{const p=radarPoint(combat.position,e.position)!;return <g key={e.id} className="scanner-hostile"><circle cx={p.x} cy={p.y} r="4" fill={HUD_MARKER_COLORS.hostile} opacity=".20"/><circle cx={p.x} cy={p.y} r="2.5" fill={HUD_MARKER_COLORS.hostile}/></g>})}
 <path className="scanner-player" d="M50 44L45.3 54L50 52L54.7 54Z" fill="#0a2936" stroke="#65ffff" strokeWidth="1.65" strokeLinejoin="round" transform={'rotate('+heading+' 50 50)'}/></g>
 {!frameLoaded&&<g fill="#dceef5" fontSize="6" textAnchor="middle"><text x="50" y="6">N</text><text x="50" y="99">S</text><text x="4" y="52">W</text><text x="96" y="52">E</text></g>}</svg></button>;
}
export function ExpandedMap({map,combat}:{map:PrimitiveMap;combat:CombatState}){
 const {bounds}=useMemo(()=>scannerGeometry(map),[map]);
 const unit=Math.max(bounds.width,bounds.height)/100;
 const p=combat.position,heading=scannerHeading(combat.facing);
 return <div className="scanner-expanded"><div className="scanner-map-meta"><strong>全域地形掃描 · 北方朝上</strong><span>X {Math.round(p.x)} / Y {Math.round(p.y)}</span></div>
 <svg viewBox={[-unit*5,-unit*5,bounds.width+unit*10,bounds.height+unit*10].join(' ')} role="img" aria-label="完整探索副本地圖">
 <WorldScan map={map} overview/><g className="scanner-rings" fill="none" stroke="#53dfe9">{bounds.circle&&<>{[.25,.5,.75].map(r=><circle key={r} cx={bounds.circle!.center.x} cy={bounds.circle!.center.y} r={bounds.circle!.radius*r} strokeWidth={unit*.13} opacity=".36"/>)}<circle className="scanner-rim" cx={bounds.circle.center.x} cy={bounds.circle.center.y} r={bounds.circle.radius} strokeWidth={unit*.42}/>{Array.from({length:36},(_,i)=>{const a=i*Math.PI/18,r=bounds.circle!.radius,c=bounds.circle!.center,inner=r-unit*(i%9===0?2:1);return <line key={i} x1={c.x+Math.cos(a)*inner} y1={c.y+Math.sin(a)*inner} x2={c.x+Math.cos(a)*r} y2={c.y+Math.sin(a)*r} strokeWidth={unit*.15} opacity=".72"/>;})}</>}<path d={'M0 '+bounds.height/2+'H'+bounds.width+'M'+bounds.width/2+' 0V'+bounds.height} strokeWidth={unit*.13} opacity=".4"/></g><circle cx={p.x} cy={p.y} r={HUD_RANGE.minimap} fill="#51f1eb" fillOpacity=".07" stroke="#72e9ec" strokeWidth={unit*.25} strokeDasharray={unit+' '+unit*.6}/>
 {scannerHostiles(map,combat,'world').map(e=><g key={e.id} className="scanner-hostile"><circle cx={e.position.x} cy={e.position.y} r={unit*1.5} fill={HUD_MARKER_COLORS.hostile} opacity=".23"/><circle cx={e.position.x} cy={e.position.y} r={unit*1.05} stroke="#ff9cab" strokeWidth={unit*.13} fill={HUD_MARKER_COLORS.hostile}/></g>)}
 <path className="scanner-player" d="M0 -2L-1.3 1.3L0 .7L1.3 1.3Z" fill="#0a2936" stroke="#65ffff" strokeWidth=".55" transform={'translate('+p.x+' '+p.y+') rotate('+heading+') scale('+unit+')'}/>
 <g fill="#dcffff" fontSize={unit*3} textAnchor="middle"><text x={bounds.width/2} y={-unit}>N</text><text x={bounds.width/2} y={bounds.height+unit*3}>S</text><text x={-unit*2.5} y={bounds.height/2}>W</text><text x={bounds.width+unit*2.5} y={bounds.height/2}>E</text></g></svg>
 <div className="scanner-legend scanner-terrain-legend"><span><i className="scanner-line-key"/>地表掃描輪廓</span><span><i className="scanner-rock-key"/>岩石障礙</span></div><div className="scanner-legend"><span>▲ 玩家</span><span style={{color:HUD_MARKER_COLORS.hostile}}>● 敵對</span><span style={{color:HUD_MARKER_COLORS.neutral}}>● 中立</span><span style={{color:HUD_MARKER_COLORS.npc}}>● NPC</span></div><small>青藍明暗為地表掃描訊號，粗線為區域覆蓋變化，非道路或海拔；全圖顯示所有存活生物，小地圖顯示近距生物。探索已暫停，按 M 或關閉視窗繼續。</small></div>;
}

/** Entry-only reveal of the same real map geometry and living entities. */
export function EveEntryScan({map,combat,progress,onSkip}:{map:PrimitiveMap;combat:CombatState;progress:number;onSkip:()=>void}){
 const {bounds}=useMemo(()=>scannerGeometry(map),[map]),clip=useId();
 const p=combat.position,unit=Math.max(bounds.width,bounds.height)/100,radius=eveScanRadius(progress,bounds);
 const phase=eveScanPhase(progress);
 const enemies=scannerHostiles(map,combat,'world').filter(e=>Math.hypot(e.position.x-p.x,e.position.y-p.y)<=radius);
 return <section className="eve-entry-scan" aria-label="EVE 副本入場掃描" data-phase={phase}>
  <header><strong>E.V.E. // AREA SCAN</strong><span>{phase==='deploy'?'環形核心展開':phase==='scan'?'正在掃描副本':'掃描完成'}</span></header>
  <svg viewBox={[-unit*3,-unit*3,bounds.width+unit*6,bounds.height+unit*6].join(' ')} role="img" aria-label="真實副本掃描進度">
   <defs><clipPath id={clip}><circle cx={p.x} cy={p.y} r={radius}/></clipPath></defs>
   <g fill="#081b24" stroke="#317b84" strokeWidth={unit*.45}>{bounds.circle?<circle cx={bounds.circle.center.x} cy={bounds.circle.center.y} r={bounds.circle.radius}/>:<rect width={bounds.width} height={bounds.height}/>}</g>
   <g clipPath={'url(#'+clip+')'}><WorldScan map={map} overview/>{enemies.map(e=><circle key={e.id} cx={e.position.x} cy={e.position.y} r={unit*1.35} fill={HUD_MARKER_COLORS.hostile}/>)}</g>
   <circle cx={p.x} cy={p.y} r={radius} fill="none" stroke="#77ffff" strokeOpacity=".75" strokeWidth={unit*.45}/>
   <circle cx={p.x} cy={p.y} r={unit*1.5} fill="#89ffff"/>
  </svg>
  <progress aria-label="掃描進度" max={1} value={progress}/><button type="button" onClick={onSkip}>略過動畫</button>
 </section>;
}
