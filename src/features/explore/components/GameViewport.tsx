import {eveHit} from '../../../game/eve/interaction';
import {useLandscape} from './useLandscape';
import type {ItemDefinitionId} from '../../../core/model/ids';
import { useCallback, useEffect, useRef, useState } from 'react';
import { routeHref } from '../../../app/navigation';
import { SPAWN_POINT, type WorldPoint } from '../../../game/config/dimensions';
import { directionFromKey, type Direction } from '../../../game/systems/movement';
import { combinedDirections } from '../../../game/systems/joystick';
import { heldQuickbarItem, quickbarIndexFromKey, stepQuickbar, quickbarSlots, autoFillQuickbar, setSessionQuickbarSlot } from '../../../core/hud/preferences';
import { cameraTarget } from '../../../game/systems/camera';
import {creatureHudAnchors} from '../../../game/entities/creaturePresentation';
import { enemyFramePosition } from '../../../game/systems/hud';
import { nearestResource } from '../../../game/systems/gathering';
import { newMapSeed } from '../../../game/maps/primitiveMap';
import { generateEraMap, mapEra } from '../../../game/maps/eraMap';
import type { PlayableEra } from '../../../core/civilization/operations';
import { gameCatalog } from '../../../data/catalog';
import type { useLocalSave } from '../../save/useLocalSave';
import { dodgeReady, startCombat, type CombatAction, type CombatState } from '../../../game/systems/combat';
import { normalizeMastery, masteryKeys } from '../../../core/progression/mastery';
import type { Character } from '../../../core/model/character';
import { CreatureHeadInfo, ExplorationHud, type HudWindow } from './ExplorationHud';
import { ItemIcon } from '../../../components/ui/ItemIcon';
import { categoryIcons } from '../../inventory/logic/presentation';
import {EveEntryScan} from './ScannerMap';
import { TargetLocks } from './TargetLocks';
import {placeWorldCards} from './placeWorldCards';
import { LootNotifications, useLootNotifications } from './LootNotifications';
import { ExpeditionPanel } from './ExpeditionPanel';
import {backpackCapacity} from '../../../core/model/backpack';
import { startExpedition, collectNode, recordVictory, recordPopulationVictories, settleExpedition, lootDelta, remainingBackpackQuantity, remainingNodeQuantity, expeditionLoot, type Outcome } from '../../../game/systems/expedition';

export function GameViewport({ playerName, save, era }: { playerName: string; era: PlayableEra; save: ReturnType<typeof useLocalSave> }) {
  const { notices, notify } = useLootNotifications();
  const initialCharacter = save.slot?.kind === 'valid' ? save.slot.envelope.state.character : undefined;
  const [expedition, setExpedition] = useState(() => startExpedition(initialCharacter!.id, generateEraMap(era,newMapSeed()),initialCharacter?.backpackTier));
  const expeditionRef = useRef(expedition);
  const [initialMastery] = useState(() => normalizeMastery(initialCharacter?.mastery));
  const [initialPractice] = useState(() => normalizeMastery(initialCharacter?.masteryPractice));
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const outcomeRef = useRef<Outcome | null>(null);
  const [committed, setCommitted] = useState(false);
  const committing = useRef(false);
  const committedRef = useRef(false);
  const combatRef = useRef<CombatState | null>(null);
  const soloCtrl = useRef<string | null>(null);
  const actionQueue = useRef(new Set<CombatAction>());
  const characterRef = useRef<Character | undefined>(undefined);
  const [combat, setCombat] = useState<CombatState | null>(null);
  const held = useRef(new Map<string, Direction>());
  const stick = useRef<readonly Direction[]>([]);
  const [inputDirections,setInputDirections]=useState<readonly Direction[]>([]);
  const [activeSlot,setActiveSlot]=useState(0);
  const [sessionSlots,setSessionSlots]=useState<readonly (ItemDefinitionId|null)[]>(()=>save.slot?.kind==='valid'?quickbarSlots(save.slot.envelope.state):Array(10).fill(null));
  const onQuickbarChange=(index:number,id:ItemDefinitionId|null)=>setSessionSlots(slots=>setSessionQuickbarSlot(slots,index,id));
  const [interactionPulse,setInteractionPulse]=useState(0);
  const [attackPulse,setAttackPulse]=useState(0);
  const [dodgePulse,setDodgePulse]=useState(0);
  const wheelArea=useRef<HTMLDivElement>(null);
  const cameraOrigin=useRef<WorldPoint>(cameraTarget(SPAWN_POINT));
  const syncDirections=useCallback(()=>{const next=combinedDirections(held.current.values(),stick.current);setInputDirections(old=>old.length===next.length&&old.every((d,i)=>d===next[i])?old:next);},[]);
  const clearInput=useCallback(()=>{held.current.clear();stick.current=[];actionQueue.current.clear();soloCtrl.current=null;syncDirections();},[syncDirections]);
  const landscape=useLandscape(clearInput);
  const position = useRef<WorldPoint>(SPAWN_POINT);
  const root = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'loading' | 'scanning' | 'ready' | 'error'>('loading');
  const [eveProgress,setEveProgress]=useState(0);
  const skipEveScan=useRef(false);
  const [error, setError] = useState('');
  const [terrainProgress,setTerrainProgress]=useState({done:0,total:0});
  const [modal,setModalState]=useState<HudWindow>(null);
  const modalRef=useRef<HudWindow>(null);
  function setModal(next:HudWindow){modalRef.current=next;clearInput();setModalState(next);if(next===null)window.requestAnimationFrame(()=>{if(!modalRef.current)root.current?.focus({preventScroll:true});});}
  const [point, setPoint] = useState<WorldPoint | null>(null);
  const [nearbyId, setNearbyId] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const state = save.slot?.kind === 'valid' ? save.slot.envelope.state : undefined;
  const currentCharacter = state?.character;
  useEffect(() => { characterRef.current = currentCharacter; }, [currentCharacter]);
  const alive = !outcome && (!combat || combat.health.current > 0);
  const hudState=state?{...state,quickbarIds:sessionSlots}:undefined;
  const heldId=hudState?heldQuickbarItem(hudState,activeSlot,expeditionLoot(expedition)):null;
  const heldItem=heldId?gameCatalog.items.get(heldId):undefined;
  const map = expedition.map;
  const gatheredIds = expedition.gathered;
  const nearby = map.resources.find((node) => node.id === nearbyId && !gatheredIds?.includes(node.id));
  const canGather = alive && status === 'ready' && !save.busy && state?.civilization.currentEra === mapEra(map) && Boolean(nearby&&remainingBackpackQuantity(expedition.loot,nearby.itemId,backpackCapacity(expedition.backpackTier))>0);
  const onDirections = useCallback((directions: readonly Direction[]) => { stick.current = modalRef.current?[]:directions; syncDirections(); }, [syncDirections]);
  useEffect(()=>{if(status==='ready'&&!modalRef.current)root.current?.focus({preventScroll:true});},[status]);
  useEffect(()=>{
    let lastStep=-Infinity;
    function wheel(event:WheelEvent){
      const area=wheelArea.current;
      if(!area||!(event.target instanceof Element)||!area.contains(event.target))return;
      if(status!=='ready'||outcomeRef.current||modalRef.current||event.ctrlKey||event.metaKey||event.altKey||!Number.isFinite(event.deltaY)||event.deltaY===0||Math.abs(event.deltaX)>Math.abs(event.deltaY))return;
      if(event.target.closest('dialog,.hud-quest-body,input,select,textarea,[contenteditable="true"]'))return;
      // Capture before Phaser's canvas listener; non-cancelable continuation events
      // still select slots. Never use defaultPrevented as an input eligibility gate.
      if(event.cancelable)event.preventDefault();
      event.stopPropagation();
      const now=performance.now();
      if(now-lastStep<65)return;
      lastStep=now;
      setActiveSlot(index=>stepQuickbar(index,event.deltaY));
    }
    window.addEventListener('wheel',wheel,{capture:true,passive:false});
    return ()=>window.removeEventListener('wheel',wheel,true);
  },[status]);

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => { if (!committedRef.current && (expeditionRef.current.gathered.length || expeditionRef.current.enemyDefeated || masteryKeys.some(key => (combatRef.current?.mastery[key] ?? initialMastery[key]) > initialMastery[key] || (combatRef.current?.masteryPractice[key] ?? initialPractice[key]) > initialPractice[key]))) { event.preventDefault(); event.returnValue = ''; } };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [initialMastery,initialPractice]);
  useEffect(() => {
    window.addEventListener('blur', clearInput);
    document.addEventListener('visibilitychange', clearInput);
    return () => { window.removeEventListener('blur', clearInput); document.removeEventListener('visibilitychange', clearInput); };
  }, [clearInput]);

  useEffect(() => {
    const container = root.current;
    if (!container) return;
    const host = document.createElement('div');
    host.className = 'phaser-host';
    container.appendChild(host);
    position.current = map.spawn;
    skipEveScan.current=false;
    let active = true;
    let game: ReturnType<typeof import('../../../game/createGame').createGame> | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    void import('../../../game/createGame').then(({ createGame }) => {
      if (!active) return;
      timer = setTimeout(() => {
        if (active) { setError('遊戲場景啟動逾時，請重試。'); setStatus('error'); }
      }, 90000);
      game = createGame(host, {
        playerName,
        map,
        readPaused: () => outcomeRef.current !== null || modalRef.current !== null || landscape.blockedRef.current,
        readCharacter: () => { if (!characterRef.current) throw new Error('角色尚未載入'); return characterRef.current; },
        readActions: () => { const next = new Set(actionQueue.current); actionQueue.current.clear(); return next; },
        onFrame: (next,origin,enemyAnchors) => {
          if(!active||outcomeRef.current)return;
          const element=wheelArea.current;
          if(!element)return;
          cameraOrigin.current=origin;
          const anatomy=enemyAnchors??creatureHudAnchors(next.enemy.position,map.enemy.radius,false);
          const anchor=enemyFramePosition(anatomy.lock,origin);
          const card=enemyFramePosition(anatomy.card,origin);
          const player=enemyFramePosition(next.position,origin);
          const camera=enemyFramePosition(origin);
          element.style.setProperty('--enemy-frame-x',anchor.x);
          element.style.setProperty('--enemy-frame-y',anchor.y);
          element.style.setProperty('--enemy-card-x',card.x);
          element.style.setProperty('--enemy-card-y',card.y);
          element.style.setProperty('--player-frame-x',player.x);
          element.style.setProperty('--player-frame-y',player.y);
          element.style.setProperty('--camera-x',camera.x);
          element.style.setProperty('--camera-y',camera.y);
          placeWorldCards(element,next,origin,anatomy.card);
        },
        onCombat: (next) => {
          if (!active || outcomeRef.current) return;
          combatRef.current=next; setCombat(next);
          const priorKills=expeditionRef.current.enemyKillCount??Number(expeditionRef.current.enemyDefeated);
          const kills=next.killCount??Number(next.enemy.health.current===0);
          if(kills>priorKills){
            const before=expeditionRef.current;
            const updated=next.population?recordPopulationVictories(before,kills):recordVictory(before);
            const received=lootDelta(before,updated);
            expeditionRef.current=updated; setExpedition(updated);
            setSessionSlots(slots=>autoFillQuickbar(slots,received.map(line=>line.id)));
            for(const line of received) notify(gameCatalog.items.get(line.id)?.name??line.id,line.quantity,line.id);
            for(const line of updated.uncollectedLoot){
              const missed=line.quantity-(before.uncollectedLoot.find(x=>x.id===line.id)?.quantity??0);
              if(missed>0)notify(gameCatalog.items.get(line.id)?.name??line.id,missed,line.id,{kind:'overflow'});
            }
          }
          if(next.health.current===0) { outcomeRef.current='defeated'; clearInput(); setOutcome('defeated'); }
        },
        onEnemyMode: () => {},
        readDirections: () => new Set(combinedDirections(held.current.values(),stick.current)),
        readGathered: () => expeditionRef.current.gathered,
        onPosition: (next) => { if (active) position.current = next; },
        onNearby: (id) => { if (active) setNearbyId(id); },
        onReady: () => { clearTimeout(timer); if (active) {clearInput();setStatus('ready');} },
        reducedMotion:window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        readSkipEveScan:()=>skipEveScan.current,
        onEveScan:progress=>{clearTimeout(timer);if(active){setEveProgress(progress);setStatus('scanning');}},
        onTerrainProgress: (done,total)=>{if(active)setTerrainProgress({done,total});},
        onInspect: (next) => { if (active) setPoint(next); },
      });
    }).catch((reason: unknown) => {
      clearTimeout(timer);
      if (active) { setError(reason instanceof Error ? reason.message : String(reason)); setStatus('error'); }
    });
    return () => {
      active = false;
      held.current.clear(); stick.current = []; actionQueue.current.clear(); soloCtrl.current = null;
      clearTimeout(timer);
      game?.destroy(true);
      host.remove();
    };
  }, [attempt, playerName, notify, map, clearInput,landscape.blockedRef]);

  function act(action: CombatAction) {
    if(status!=='ready'||!alive||outcomeRef.current||modalRef.current||landscape.blockedRef.current)return;
    if(action==='dodge'&&(!combatRef.current||!dodgeReady(combatRef.current)||actionQueue.current.has('dodge')))return;
    actionQueue.current.add(action);
    // A cooling dodge is not a usable action; attacks retain their existing input feedback.
    if(action==='attack')setAttackPulse(value=>value+1);
    else setDodgePulse(value=>value+1);
  }
  function withdraw() {
    if (status!=='ready' || outcomeRef.current || modalRef.current || !combatRef.current) return;
    if (!window.confirm('確定撤離？本次探索將結束並進入結算。')) return;
    outcomeRef.current='withdrawn'; setOutcome('withdrawn');
    clearInput();
  }
  async function settle() {
    const result=outcomeRef.current, snapshot=combatRef.current;
    if (!result || !snapshot || committing.current || committedRef.current || save.busy) return;
    committing.current=true;
    try {
      await save.mutateState(current=>settleExpedition(current,gameCatalog,expeditionRef.current,result,snapshot.mastery,undefined,snapshot.masteryPractice),
        '探索結算已保存。',()=>{committedRef.current=true;setCommitted(true);});
    } finally { committing.current=false; }
  }
  function gather() {
    if (!alive || outcomeRef.current || modalRef.current || status!=='ready'||landscape.blockedRef.current) return;
    setInteractionPulse(value=>value+1);
    if(save.busy||!state||state.civilization.currentEra!==mapEra(map))return;
    const location=position.current;
    const node=nearestResource(location,expeditionRef.current.gathered,map.resources,map.obstacles,map.bounds);
    if(!node)return;
    const before=expeditionRef.current;
    const next=collectNode(before,node.id,location);
    const amount=lootDelta(before,next).find(line=>line.id===node.itemId)?.quantity??0;
    if(amount>0){
      expeditionRef.current=next;setExpedition(next);
      setSessionSlots(slots=>autoFillQuickbar(slots,[node.itemId]));
      notify(node.label,amount,node.itemId);
    }
    const remaining=remainingNodeQuantity(next,node.id);
    if(remaining>0)notify(node.label,remaining,node.itemId,{kind:'remaining'});
  }

  return (
    <div className="explore-viewport" onBlur={(event) => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) clearInput();
    }} onKeyDown={(event) => {
      if(landscape.blockedRef.current)return;
      const editing=event.target instanceof HTMLElement&&event.target.closest('input,textarea,select,[contenteditable="true"]');
      if(outcomeRef.current||status!=='ready'||event.defaultPrevented||editing)return;
      if(event.key.toLowerCase()==='m'&&!event.ctrlKey&&!event.altKey&&!event.metaKey&&!event.shiftKey&&(modalRef.current===null||modalRef.current==='map')){
        event.preventDefault();if(!event.repeat)setModal(modalRef.current==='map'?null:'map');return;
      }
      if(event.key.toLowerCase()==='b'&&!event.ctrlKey&&!event.altKey&&!event.metaKey&&!event.shiftKey&&(modalRef.current===null||modalRef.current==='backpack')){
        event.preventDefault();if(!event.repeat)setModal(modalRef.current==='backpack'?null:'backpack');return;
      }
      if(modalRef.current || (event.target instanceof HTMLElement && event.target.closest('dialog')))return;
      if (event.key === 'Control') {
        if (!event.repeat && !event.altKey && !event.metaKey && !event.shiftKey) soloCtrl.current = soloCtrl.current ? null : event.code;
        return;
      }
      soloCtrl.current = null;
      if (outcomeRef.current || status !== 'ready' || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key.toLowerCase() === 'e') { event.preventDefault(); if (!event.repeat) gather(); return; }
      const slot=quickbarIndexFromKey(event.key);
      if(slot!==undefined){event.preventDefault();if(!event.repeat){setActiveSlot(slot);}return;}
      const direction = directionFromKey(event.key);
      if (!direction) return;
      event.preventDefault();
      held.current.set('key:' + event.code, direction);
      syncDirections();
    }} onKeyUp={(event) => {
      if(modalRef.current)return;
      if (event.key === 'Control') { if (soloCtrl.current === event.code) act('dodge'); soloCtrl.current = null; return; }
      if (held.current.delete('key:' + event.code)) { event.preventDefault(); syncDirections(); }
    }}>
      {landscape.blocked&&!outcome&&<div className="explore-landscape-gate" role="dialog" aria-modal="true" aria-label="請旋轉手機"><strong>請將手機轉為橫向</strong><p>探索已暫停，轉成橫向後即可繼續。</p><button type="button" onClick={()=>void landscape.landscape()}>切換橫向全螢幕</button><a href={routeHref('home')} onClick={event=>{if(!window.confirm('放棄尚未結算的探索？'))event.preventDefault();}}>返回據點</a></div>}
      <small className="muted">地圖種子：{map.seed.toString(16).padStart(8,'0')}</small>
      <div className="explore-map-wrap" ref={wheelArea}>
      <div className="phaser-frame" ref={root} tabIndex={0} onPointerDown={(event) => { if(event.pointerType==='mouse')event.currentTarget.focus({ preventScroll: true }); if(status==='ready'&&alive&&!outcomeRef.current&&!modalRef.current&&!landscape.blockedRef.current&&event.button===0&&event.target instanceof HTMLCanvasElement&&!event.ctrlKey&&!event.altKey&&!event.metaKey&&!event.shiftKey){const canvas=event.target,rect=canvas.getBoundingClientRect();if(rect.width>0&&rect.height>0&&eveHit(canvas.dataset.eveHitArea,(event.clientX-rect.left)/rect.width,(event.clientY-rect.top)/rect.height)){canvas.dispatchEvent(new Event('epoch-eve-tap'));soloCtrl.current=null;return;}} if (event.pointerType === 'mouse' && event.button === 0 && !event.altKey && !event.metaKey && !event.shiftKey && event.target instanceof HTMLCanvasElement) { if(event.ctrlKey&&soloCtrl.current)act('dodge'); if(!event.ctrlKey||soloCtrl.current)act('attack'); } soloCtrl.current = null; }} aria-label={(gameCatalog.eras.get(era)?.name??era)+'探索場景，方向鍵或 WASD 移動，左鍵攻擊，單按 Ctrl 閃避，E 採集，B 背包，M 地圖'} />
      {status==='loading'&&<div className="explore-loading" role="status"><strong>正在生成探索副本</strong><span>{terrainProgress.total?'地形 '+terrainProgress.done+' / '+terrainProgress.total:'載入美術素材與地圖資料…'}</span><progress max={terrainProgress.total||1} value={terrainProgress.done}/></div>}
      {status==='scanning'&&combat&&<EveEntryScan map={map} combat={combat} progress={eveProgress} onSkip={()=>{skipEveScan.current=true;}}/>}
      <div className="world-viewport-overlays">
      {!outcome&&combat&&status==='ready'&&!modal&&<TargetLocks cameraOrigin={cameraOrigin.current} combat={combat} map={map} gathered={gatheredIds} collectedByNode={expedition.collectedByNode} nearby={nearby} canGather={canGather}/>}
      {!outcome&&combat&&status==='ready'&&!modal&&<CreatureHeadInfo combat={combat} map={map}/>}
      {!outcome&&combat&&heldId&&heldItem&&<span className="hud-held-item" role="img" aria-label={'手持：'+heldItem.name}><ItemIcon id={heldId} fallback={categoryIcons[heldItem.category]} size={24}/></span>}
      </div>
      {!outcome&&hudState&&<ExplorationHud state={hudState} onQuickbarChange={onQuickbarChange} save={save} combat={combat??startCombat(hudState.character,map)} map={map} expedition={expedition} ready={status==='ready'&&alive} canGather={canGather} interactionPulse={interactionPulse} attackPulse={attackPulse} dodgePulse={dodgePulse} modal={modal} setModal={setModal} onDirections={onDirections} inputDirections={inputDirections} activeSlot={activeSlot} setActiveSlot={setActiveSlot} act={act} gather={gather} withdraw={withdraw}/>}
      </div>

      {status === 'error' && <div className="save-actions"><p role="alert">{error}</p><button onClick={() => { if (!window.confirm('重新載入將清除本次未結算成果，確定？')) return; const fresh=startExpedition(expeditionRef.current.playerId,map,expeditionRef.current.backpackTier); expeditionRef.current=fresh;setExpedition(fresh);if(state)setSessionSlots(quickbarSlots(state)); combatRef.current=null;setCombat(null);setStatus('loading');setError('');setPoint(null);setNearbyId(null);setAttempt(value=>value+1); }}>重新載入場景</button><a className="explore-return" href={routeHref('home')} onClick={event=>{if(!window.confirm('放棄尚未結算的探索並返回據點？'))event.preventDefault();}}>放棄本次探索</a></div>}
      {outcome && combat && <ExpeditionPanel expedition={expedition} outcome={outcome} committed={committed} busy={save.busy} mastery={combat.mastery} initial={initialMastery} settle={()=>void settle()} error={save.error} retry={()=>void save.reload()} />}
      <LootNotifications notices={notices} />
      {save.error && <p role="alert" className="save-error">{save.error}</p>}
      {save.message && <p role="status">{save.message}</p>}
      {point && <small className="muted">檢視座標 X {point.x} / Y {point.y}</small>}
      <p className="muted">拖曳搖桿移動；電腦使用 WASD／方向鍵（搖桿同步）、1～0／滑鼠滾輪選取快捷欄，B 開關探索背包、M 開關地圖，靠近資源按 E 或採集按鈕；滑鼠左鍵自動選擇近距敵人攻擊、單按 Ctrl（放開觸發）閃避。請撤離或戰敗結算後再離開；直接刷新或瀏覽器返回可能失去未結算進度。</p>
    </div>
  );
}
