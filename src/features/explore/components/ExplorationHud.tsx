import {enemyPreparing} from '../../../game/systems/enemyAI';
import {useMemo,useState} from 'react';
import {terrainLayout,terrainLabelAt,expeditionTerrainLayout} from '../../../game/maps/terrainLayout';
import type {GameState} from '../../../core/model/gameState';
import type {ItemDefinitionId} from '../../../core/model/ids';
import {dodgeReady,type CombatAction,type CombatState} from '../../../game/systems/combat';
import type {PrimitiveMap} from '../../../game/maps/primitiveMap';
import type {Expedition} from '../../../game/systems/expedition';
import {backpackCapacity} from '../../../core/model/backpack';
import {expeditionLoot,shortcutStackQuantity,occupiedBackpackSlots} from '../../../game/systems/expedition';
import type {Direction} from '../../../game/systems/movement';
import {nearestHudTarget,hostileLockStyle,hostileStateLabel} from '../../../game/systems/hud';
import {gameCatalog} from '../../../data/catalog';
import {findQuest} from '../../../data/quests';
import {questView} from '../../../core/quests/rules';
import {quickbarSlots,toggleQuestPin,QUEST_PIN_LIMIT} from '../../../core/hud/preferences';
import type {useLocalSave} from '../../save/useLocalSave';
import {ItemIcon} from '../../../components/ui/ItemIcon';
import {VirtualJoystick} from './DirectionControls';
import {HudArt,HudButton,hudUrl} from './HudArt';
import {HudModal} from './HudModal';
import {ExpeditionBackpack} from './ExpeditionBackpack';
import {EdenScanReadout} from './EdenScanReadout';
import {MiniMap,ExpandedMap} from './ScannerMap';
export type HudWindow='settings'|'backpack'|'map'|null;
const bars=[['health','生命值','♥'],['energy','體力','ϟ'],['hunger','飽食度','◒'],['water','水量','◈'],['temperature','體溫','♨']] as const;
function PlayerHud({state,combat,map}:{state:GameState;combat:CombatState;map:PrimitiveMap}){
 const [open,setOpen]=useState(true);
 const {character}=state;
 const ancient=map.era==='ancient';
 const patches=useMemo(()=>ancient?[]:map.bounds?.circle?expeditionTerrainLayout(map.seed,map.bounds.width,map.bounds.height).patches:terrainLayout(map.seed).patches,[ancient,map.seed,map.bounds]);
 const eraName=gameCatalog.eras.get(map.era??'primitive')?.name??(ancient?'古文明':'白堊紀');
 const terrain=ancient?'古文明遺跡':terrainLabelAt(combat.position,patches);
 return <section className={'hud-player'+(open?'':' hud-player-collapsed')} aria-label="玩家資訊">
  <HudArt name="screen-player-backdrop-v2" className="hud-player-backdrop"/>
  <div className="hud-era" aria-label="場景資訊"><HudArt name="era-terrain-frame"/><div className="hud-era-copy"><strong className="hud-era-title">{eraName}・探索場景</strong><span className="hud-era-terrain">地形：{terrain}</span></div></div>
  <button className="hud-player-heading" type="button" aria-label="玩家資訊／數值收放" aria-expanded={open} onClick={()=>setOpen(!open)}>
   <HudArt name="player-panel"/><span className="hud-avatar" aria-hidden="true"><HudArt name="player-avatar-frame"/><span className="hud-avatar-placeholder">◈</span></span><HudArt name="player-text-lines" className="hud-text-lines"/><span className="hud-player-text"><strong>{character.name}</strong><span className="hud-player-meta"><small>ID: {character.id}</small><small>職業：未開放</small></span><b>Lv. {character.level}</b></span>
  </button>
  {open&&<div className="hud-stats">{bars.map(([id,label,symbol])=>{
   const live=id==='health';const percent=live?Math.max(0,Math.min(100,combat.health.current/combat.health.max*100)):0;
   return <div className={'hud-stat '+(!live?'hud-stat-inactive':'')} key={id}><span className="hud-stat-icon"><HudArt name={'stat-'+id+'-icon'}/><span className="hud-stat-fallback" aria-hidden="true">{symbol}</span></span><div><span className="hud-stat-label">{label} <b>{live?combat.health.current+' / '+combat.health.max:'未開放'}</b></span><div className="hud-stat-track" role={live?'progressbar':undefined} aria-label={label} aria-valuemin={live?0:undefined} aria-valuemax={live?combat.health.max:undefined} aria-valuenow={live?combat.health.current:undefined} style={{backgroundImage:'url("'+hudUrl('stat-'+id+'-empty')+'")'}}>{live&&<span className="hud-stat-fill" style={{clipPath:'inset(0 '+(100-percent)+'% 0 0)',backgroundImage:'url("'+hudUrl('stat-'+id+'-full')+'")'}}/>}</div></div></div>;
  })}</div>}
 </section>;
}
function QuestHud({state,save}:{state:GameState;save:ReturnType<typeof useLocalSave>}){
 const [open,setOpen]=useState(true);
 const pins=state.pinnedQuestIds??[];
 return <section className={'hud-quests'+(open?'':' hud-quests-collapsed')} aria-label="任務追蹤"><button type="button" className="hud-quest-header" aria-label={open?'收起任務欄':'展開任務欄'} aria-expanded={open} onClick={()=>setOpen(!open)}><svg className="hud-quest-symbol" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12l3 3v15H3V6zM8 8h8M8 12h8M8 16h5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/></svg><span>任務</span><span className="hud-quest-chevron" aria-hidden="true">{open?'▾':'▸'}</span></button>
 {open&&<><div className="hud-quest-body"><div className="hud-quest-content">
 {pins.length===0?<p>尚未釘選任務</p>:pins.map(id=>{const q=findQuest(id);if(!q)return null;const v=questView(state,q);return <div className="hud-quest-row" key={id}><strong>{v.status==='claimed'?'✓':'□'} {q.title}</strong><small>{v.status==='claimed'?'已完成':v.ready?'可交付':v.lines.map(line=>(gameCatalog.items.get(line.itemId)?.name??line.itemId)+' '+Math.min(line.held,line.quantity)+'/'+line.quantity).join(' · ')}</small></div>;})}
 <details><summary>管理釘選</summary>{(state.quests??[]).map(q=><button type="button" key={q.id} aria-pressed={pins.includes(q.id)} disabled={save.busy||(!pins.includes(q.id)&&pins.length>=QUEST_PIN_LIMIT)} onClick={()=>void save.mutateState(s=>toggleQuestPin(s,q.id),'任務釘選已保存。')}>{pins.includes(q.id)?'取消':'釘選'} {findQuest(q.id)?.title}</button>)}{!state.quests?.length&&<small>請先與據點 NPC 交談並接受任務。</small>}</details>
 </div></div><div className="hud-quest-bottom" aria-hidden="true"><span/></div></>}</section>;
}
export function ExplorationHud({state,save,combat,map,expedition,ready,canGather,interactionPulse,attackPulse,dodgePulse,modal,setModal,onDirections,inputDirections,activeSlot,setActiveSlot,onQuickbarChange,act,gather,withdraw}:{state:GameState;save:ReturnType<typeof useLocalSave>;combat:CombatState;map:PrimitiveMap;expedition:Expedition;ready:boolean;canGather:boolean;interactionPulse:number;attackPulse:number;dodgePulse:number;modal:HudWindow;setModal:(v:HudWindow)=>void;onDirections:(d:readonly Direction[])=>void;inputDirections:readonly Direction[];activeSlot:number;setActiveSlot:(i:number)=>void;onQuickbarChange:(index:number,id:ItemDefinitionId|null)=>void;act:(a:CombatAction)=>void;gather:()=>void;withdraw:()=>void}){
 const [touch,setTouch]=useState(true);
 const [selected,setSelected]=useState<ItemDefinitionId|null>(null);
 const loot=expeditionLoot(expedition),slots=quickbarSlots(state);
 const capacity=backpackCapacity(expedition.backpackTier),used=occupiedBackpackSlots(loot);
 const blocked=!ready||modal!==null;
 const dodgeCooling=!dodgeReady(combat);
 const openBag=()=>{setSelected(null);setModal('backpack');};
 const activeId=slots[activeSlot]??null;
 const activeItem=activeId?gameCatalog.items.get(activeId):undefined;
 const activeQuantity=shortcutStackQuantity(activeId,loot,gameCatalog);

 return <div className="epoch-hud">
  <PlayerHud state={state} combat={combat} map={map}/>
  <MiniMap map={map} combat={combat} disabled={blocked} open={()=>setModal('map')}/>
  <HudButton name="settings-button" symbol="⚙" label="設定（暫停遊戲）" className="hud-settings" onClick={()=>setModal('settings')}/>
  <QuestHud state={state} save={save}/>
  <div className="hud-drawer"><div className="hud-quickbar-summary" aria-label="目前選取物品"><span>{(activeSlot+1)%10} · {activeItem&&activeQuantity>0?'手持 '+activeItem.name+' ×'+activeQuantity:activeItem?activeItem.name+' ×0（未持有）':'空手'}</span></div><HudArt name="hotbar-frame"/><div className="hud-slots" aria-label="十格快捷欄">{slots.map((id,i)=>{
   const qty=shortcutStackQuantity(id,loot,gameCatalog);
   return <button key={i} type="button" className={'hud-slot'+(i===activeSlot?' hud-slot-active':'')+(id&&qty===0?' hud-slot-unavailable':'')} aria-pressed={i===activeSlot} aria-label={'快捷欄 '+((i+1)%10)+' '+(id?gameCatalog.items.get(id)?.name+'，本次持有 '+qty:'空白，選取後空手')} title={id?gameCatalog.items.get(id)?.name+' ×'+qty:'空白快捷格'} onClick={()=>setActiveSlot(i)}><HudArt key={i===activeSlot?'selected':'idle'} name={i===activeSlot?'slot-selected':'slot-idle'}/><small>{(i+1)%10}</small>{id&&<><ItemIcon id={id} size={22}/><span>{qty}</span></>}</button>;
  })}</div></div>
  <HudButton name="backpack-button" symbol="▣" label="探索背包" className="hud-backpack" onClick={openBag}/><span className={'hud-backpack-count'+(used===capacity?' hud-backpack-full':'')}>{used}/{capacity}</span>
  <HudButton name="withdraw-button" symbol="撤離" label="撤離並結算" className="hud-withdraw" disabled={blocked} onClick={withdraw}/>
  {touch&&<div className="hud-touch"><HudButton name="attack-button" immediateTouch symbol="⚔" label="攻擊" className="hud-attack" disabled={blocked} pulse={attackPulse} onClick={()=>act('attack')}/><HudButton name="dodge-button" immediateTouch symbol="≪" label={dodgeCooling?'閃避（冷卻中）':'閃避'} className={'hud-dodge'+(dodgeCooling?' hud-dodge-cooling':'')} disabled={blocked||dodgeCooling} pulse={dodgePulse} onClick={()=>act('dodge')}/><HudButton name="interact-button" immediateTouch symbol="✋" label={canGather?'採集／情境互動':'互動（附近無可採集物）'} className={'hud-interact'+(!canGather?' hud-interact-idle':'')} disabled={blocked} pulse={interactionPulse} onClick={gather}/><div className="hud-joystick"><VirtualJoystick disabled={blocked} onDirections={onDirections} directions={inputDirections}/></div></div>}
  <div className="hud-decor-bottom"><HudArt name="screen-bottom-v2"/></div>
  {modal==='settings'&&<HudModal title="遊戲已暫停" close={()=>setModal(null)}><p>探索中的移動、戰鬥及敵人活動已暫停。</p><label><input type="checkbox" checked={touch} onChange={e=>setTouch(e.target.checked)}/> 顯示觸控操作按鍵（電腦可關閉）</label><p>電腦操作：WASD / 方向鍵移動、滑鼠左鍵自動選擇近距敵人攻擊、單按 Ctrl 閃避、E 採集、1～0 或滑鼠滾輪切換手持物品；手機點選快捷格。按 B 或背包按鍵開啟探索背包，再按 B 關閉。點擊小地圖或按 M 開關探索地圖。</p><button className="character-primary" type="button" onClick={()=>setModal(null)}>繼續遊戲</button></HudModal>}
  {modal==='map'&&<HudModal title="探索地圖" close={()=>setModal(null)}><ExpandedMap map={map} combat={combat}/></HudModal>}
  {modal==='backpack'&&<HudModal title="探索背包" close={()=>setModal(null)}><ExpeditionBackpack state={state} save={save} loot={loot} capacity={capacity} selected={selected} onSelect={setSelected} initialIndex={activeSlot} onQuickbarChange={onQuickbarChange}/></HudModal>}
 </div>;
}

/** World overlay is outside the responsive HUD panel, including on portrait devices. */
export function CreatureHeadInfo({combat,map}:{combat:CombatState;map:PrimitiveMap}){
 const target=nearestHudTarget(combat.position,[{id:map.enemy.id,kind:'hostile' as const,position:combat.enemy.position,visible:combat.enemy.mode!=='defeated'}]);
 const mode=combat.enemy.mode,style=hostileLockStyle(mode,enemyPreparing(combat.enemy));
 if(!target||!style||combat.enemy.health.current<=0)return null;
 return <section className={'hud-creature hud-creature-world eden-world-card '+(style==='attack'?'hud-danger':'hud-alert')} style={{left:0,top:0}} aria-label="附近生物資訊"><HudArt key={style} name={style==='attack'?'creature-danger':'creature-alert'} className="eden-original-frame"/><EdenScanReadout compact sampleId={map.enemy.id} name={map.enemy.name} meta={'Lv. '+map.enemy.level+' · '+hostileStateLabel(combat.enemy)} icon={<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="11" fill="none" stroke="currentColor"/><path d="M16 4v6m0 12v6M4 16h6m12 0h6M12 16l4-5 4 5-4 5Z" fill="none" stroke="currentColor" strokeWidth="1.5"/></svg>} action={hostileStateLabel(combat.enemy)}/></section>;
}
