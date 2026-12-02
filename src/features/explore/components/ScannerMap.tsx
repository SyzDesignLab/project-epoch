import {memo,useId,useMemo,useState} from 'react';
import type {PrimitiveMap} from '../../../game/maps/primitiveMap';
import type {CombatState} from '../../../game/systems/combat';
import {scannerGeometry,scannerHostiles,scannerHeading} from '../../../game/systems/scannerMap';
import {HUD_MARKER_COLORS,HUD_RANGE,radarPoint} from '../../../game/systems/hud';
import {HudArt} from './HudArt';

const WorldScan=memo(function WorldScan({map}:{map:PrimitiveMap}){
 const {bounds,contours,obstacles}=useMemo(()=>scannerGeometry(map),[map]);
 const clip=useId(),grid=useId();
 const boundary=bounds.circle?<circle cx={bounds.circle.center.x} cy={bounds.circle.center.y} r={bounds.circle.radius}/>:<rect width={bounds.width} height={bounds.height}/>;
 return <g className="scanner-world"><defs><clipPath id={clip}>{boundary}</clipPath><pattern id={grid} width="80" height="80" patternUnits="userSpaceOnUse"><path d="M80 0H0V80" fill="none" stroke="#1a6976" strokeWidth=".8"/></pattern></defs>
 <g clipPath={'url(#'+clip+')'}><rect width={bounds.width} height={bounds.height} fill="#061b25"/>
 {contours.map(p=><path key={p.kind} className={'scanner-contour scanner-'+p.kind} d={p.d} fill="none" stroke={p.kind==='major'?'#4cf1ef':p.kind==='minor'?'#1d929c':'#21616d'} strokeWidth={p.kind==='major'?4.5:p.kind==='minor'?2.5:1.5} strokeOpacity={p.kind==='major'?.88:p.kind==='minor'?.55:.38} strokeLinecap="round" strokeLinejoin="round"/> )}
 <rect width={bounds.width} height={bounds.height} fill={'url(#'+grid+')'} opacity=".38"/>
 {obstacles.map((o,i)=><circle key={i} cx={o.x} cy={o.y} r={o.radius} fill="#071822" stroke="#70bec5" strokeWidth="3"/>)}</g>
 <g fill="none" stroke="#76f7fa" strokeWidth="5">{boundary}</g></g>;
});
export function MiniMap({map,combat,open,disabled}:{map:PrimitiveMap;combat:CombatState;open:()=>void;disabled:boolean}){
 const [frameLoaded,setFrameLoaded]=useState(false);
 const heading=scannerHeading(combat.facing),clip=useId(),scale=44/HUD_RANGE.minimap;
 const enemies=scannerHostiles(map,combat);
 return <button type="button" className="hud-radar" aria-label="開啟地圖（M）" title="開啟地圖（M）" disabled={disabled} onClick={open}><HudArt name="minimap-frame" onLoad={()=>setFrameLoaded(true)}/><svg viewBox="0 0 100 100" role="img" aria-label="近距離掃描地圖，北方朝上">
 <defs><clipPath id={clip}><circle cx="50" cy="50" r="44"/></clipPath></defs>
 <g clipPath={'url(#'+clip+')'}><circle cx="50" cy="50" r="44" fill="#081e29"/>
 <g transform={'translate(50 50) scale('+scale+') translate('+(-combat.position.x)+' '+(-combat.position.y)+')'}><WorldScan map={map}/></g>
 {[15,30,44].map(n=><circle key={n} cx="50" cy="50" r={n} fill="none" stroke="#65e6ed" strokeOpacity=".42" strokeWidth=".3"/>)}<path d="M6 50H94M50 6V94" stroke="#65e6ed" strokeOpacity=".45" strokeWidth=".3"/>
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
 <WorldScan map={map}/><circle cx={p.x} cy={p.y} r={HUD_RANGE.minimap} fill="#51f1eb" fillOpacity=".07" stroke="#72e9ec" strokeWidth={unit*.25} strokeDasharray={unit+' '+unit*.6}/>
 {scannerHostiles(map,combat).map(e=><circle key={e.id} cx={e.position.x} cy={e.position.y} r={unit*.8} fill={HUD_MARKER_COLORS.hostile}/>)}
 <path d="M0 -2L-1.3 1.3L0 .7L1.3 1.3Z" fill="#0a2936" stroke="#65ffff" strokeWidth=".55" transform={'translate('+p.x+' '+p.y+') rotate('+heading+') scale('+unit+')'}/>
 <g fill="#dcffff" fontSize={unit*3} textAnchor="middle"><text x={bounds.width/2} y={-unit}>N</text><text x={bounds.width/2} y={bounds.height+unit*3}>S</text><text x={-unit*2.5} y={bounds.height/2}>W</text><text x={bounds.width+unit*2.5} y={bounds.height/2}>E</text></g></svg>
 <div className="scanner-legend scanner-terrain-legend"><span><i className="scanner-line-key"/>地表掃描輪廓</span><span><i className="scanner-rock-key"/>岩石障礙</span></div><div className="scanner-legend"><span>▲ 玩家</span><span style={{color:HUD_MARKER_COLORS.hostile}}>● 敵對</span><span style={{color:HUD_MARKER_COLORS.neutral}}>● 中立</span><span style={{color:HUD_MARKER_COLORS.npc}}>● NPC</span></div><small>線條為實際地表覆蓋變化，並非道路或海拔；生物僅顯示掃描範圍內。探索已暫停，按 M 或關閉視窗繼續。</small></div>;
}
