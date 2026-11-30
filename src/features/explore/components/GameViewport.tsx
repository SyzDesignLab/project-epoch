import { useCallback, useEffect, useRef, useState } from 'react';
import { routeHref } from '../../../app/navigation';
import { SPAWN_POINT, type WorldPoint } from '../../../game/config/dimensions';
import { directionFromKey, type Direction } from '../../../game/systems/movement';
import { nearestResource } from '../../../game/systems/gathering';
import { newMapSeed } from '../../../game/maps/primitiveMap';
import { generateEraMap, mapEra } from '../../../game/maps/eraMap';
import type { PlayableEra } from '../../../core/civilization/operations';
import { gameCatalog } from '../../../data/catalog';
import type { useLocalSave } from '../../save/useLocalSave';
import type { EnemyMode } from '../../../game/systems/enemyAI';
import { startCombat, type CombatAction, type CombatState } from '../../../game/systems/combat';
import { normalizeMastery, masteryKeys } from '../../../core/progression/mastery';
import type { Character } from '../../../core/model/character';
import { CombatControls } from './CombatControls';
import { ExplorationStatus } from './ExplorationStatus';
import { ResourcePopup } from './ResourcePopup';
import { LootNotifications, useLootNotifications } from './LootNotifications';
import { ExpeditionPanel } from './ExpeditionPanel';
import { startExpedition, collectNode, recordVictory, settleExpedition, enemyLoot, type Outcome } from '../../../game/systems/expedition';
import { VirtualJoystick } from './DirectionControls';

export function GameViewport({ playerName, save, era }: { playerName: string; era: PlayableEra; save: ReturnType<typeof useLocalSave> }) {
  const { notices, notify } = useLootNotifications();
  const initialCharacter = save.slot?.kind === 'valid' ? save.slot.envelope.state.character : undefined;
  const [expedition, setExpedition] = useState(() => startExpedition(initialCharacter!.id, generateEraMap(era,newMapSeed())));
  const expeditionRef = useRef(expedition);
  const [initialMastery] = useState(() => normalizeMastery(initialCharacter?.mastery));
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
  const position = useRef<WorldPoint>(SPAWN_POINT);
  const root = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState('');
  const [enemyMode, setEnemyMode] = useState<EnemyMode>('patrol');
  const [point, setPoint] = useState<WorldPoint | null>(null);
  const [nearbyId, setNearbyId] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const state = save.slot?.kind === 'valid' ? save.slot.envelope.state : undefined;
  const currentCharacter = state?.character;
  useEffect(() => { characterRef.current = currentCharacter; }, [currentCharacter]);
  const alive = !outcome && (!combat || combat.health.current > 0);
  const map = expedition.map;
  const gatheredIds = expedition.gathered;
  const nearby = map.resources.find((node) => node.id === nearbyId && !gatheredIds?.includes(node.id));
  const canGather = alive && status === 'ready' && !save.busy && state?.civilization.currentEra === mapEra(map) && Boolean(nearby);
  const onDirections = useCallback((directions: readonly Direction[]) => { stick.current = directions; }, []);

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => { if (!committedRef.current && (expeditionRef.current.gathered.length || expeditionRef.current.enemyDefeated || masteryKeys.some(key => (combatRef.current?.mastery[key] ?? initialMastery[key]) > initialMastery[key]))) { event.preventDefault(); event.returnValue = ''; } };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [initialMastery]);
  useEffect(() => {
    const clear = () => { held.current.clear(); stick.current = []; actionQueue.current.clear(); soloCtrl.current = null; };
    window.addEventListener('blur', clear);
    document.addEventListener('visibilitychange', clear);
    return () => { window.removeEventListener('blur', clear); document.removeEventListener('visibilitychange', clear); clear(); };
  }, []);

  useEffect(() => {
    const container = root.current;
    if (!container) return;
    const host = document.createElement('div');
    host.className = 'phaser-host';
    container.appendChild(host);
    position.current = map.spawn;
    let active = true;
    let game: ReturnType<typeof import('../../../game/createGame').createGame> | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    void import('../../../game/createGame').then(({ createGame }) => {
      if (!active) return;
      timer = setTimeout(() => {
        if (active) { setError('遊戲場景啟動逾時，請重試。'); setStatus('error'); }
      }, 15000);
      game = createGame(host, {
        playerName,
        map,
        readPaused: () => outcomeRef.current !== null,
        readCharacter: () => { if (!characterRef.current) throw new Error('角色尚未載入'); return characterRef.current; },
        readActions: () => { const next = new Set(actionQueue.current); actionQueue.current.clear(); return next; },
        onCombat: (next) => {
          if (!active || outcomeRef.current) return;
          combatRef.current=next; setCombat(next);
          if (next.enemy.health.current===0 && !expeditionRef.current.enemyDefeated) {
            const updated=recordVictory(expeditionRef.current);
            expeditionRef.current=updated; setExpedition(updated);
            for(const line of enemyLoot(map)) notify(gameCatalog.items.get(line.id)?.name??line.id,line.quantity,line.id);
          }
          if(next.health.current===0) { outcomeRef.current='defeated'; setOutcome('defeated'); }
        },
        onEnemyMode: (mode) => { if (active) setEnemyMode(mode); },
        readDirections: () => new Set([...held.current.values(), ...stick.current]),
        readGathered: () => expeditionRef.current.gathered,
        onPosition: (next) => { if (active) position.current = next; },
        onNearby: (id) => { if (active) setNearbyId(id); },
        onReady: () => { clearTimeout(timer); if (active) setStatus('ready'); },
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
  }, [attempt, playerName, notify, map]);

  function act(action: CombatAction) { if (status === 'ready' && alive && !outcomeRef.current) actionQueue.current.add(action); }
  function withdraw() {
    if (status!=='ready' || outcomeRef.current || !combatRef.current) return;
    if (!window.confirm('確定撤離？本次探索將結束並進入結算。')) return;
    outcomeRef.current='withdrawn'; setOutcome('withdrawn');
    held.current.clear(); stick.current=[]; actionQueue.current.clear();
  }
  async function settle() {
    const result=outcomeRef.current, snapshot=combatRef.current;
    if (!result || !snapshot || committing.current || committedRef.current || save.busy) return;
    committing.current=true;
    try {
      await save.mutateState(current=>settleExpedition(current,gameCatalog,expeditionRef.current,result,snapshot.mastery),
        '探索結算已保存。',()=>{committedRef.current=true;setCommitted(true);});
    } finally { committing.current=false; }
  }
  function gather() {
    if (!alive || outcomeRef.current || status!=='ready' || save.busy || !state || state.civilization.currentEra!==mapEra(map)) return;
    const location=position.current;
    const node=nearestResource(location,expeditionRef.current.gathered,map.resources,map.obstacles);
    if(!node)return;
    const next=collectNode(expeditionRef.current,node.id,location);
    expeditionRef.current=next;setExpedition(next);
    notify(node.label,node.quantity,node.itemId);
  }

  return (
    <div className="explore-viewport" onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) { held.current.clear(); stick.current = []; actionQueue.current.clear(); soloCtrl.current = null; }
    }} onKeyDown={(event) => {
      if (event.key === 'Control') {
        if (!event.repeat && event.target === root.current && !event.altKey && !event.metaKey && !event.shiftKey) soloCtrl.current = soloCtrl.current ? null : event.code;
        return;
      }
      soloCtrl.current = null;
      if (outcomeRef.current || status !== 'ready' || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key.toLowerCase() === 'e') { event.preventDefault(); if (!event.repeat) gather(); return; }
      const direction = directionFromKey(event.key);
      if (!direction) return;
      event.preventDefault();
      held.current.set('key:' + event.code, direction);
    }} onKeyUp={(event) => {
      if (event.key === 'Control') { if (soloCtrl.current === event.code) act('dodge'); soloCtrl.current = null; return; }
      if (directionFromKey(event.key)) { event.preventDefault(); held.current.delete('key:' + event.code); }
    }}>
      <small className="muted">地圖種子：{map.seed.toString(16).padStart(8,'0')}</small>
      {!outcome && <button type="button" className="explore-return" disabled={status!=='ready'} onClick={withdraw}>撤離並結算 → 返回據點</button>}
      {state && <ExplorationStatus character={state.character} mode={enemyMode} health={combat?.health ?? startCombat(state.character,map).health} />}
      <div className="explore-map-wrap">
      <div className="phaser-frame" ref={root} tabIndex={0} onPointerDown={(event) => { event.currentTarget.focus({ preventScroll: true }); soloCtrl.current = null; if (event.pointerType === 'mouse' && event.button === 0 && !event.ctrlKey && !event.altKey && !event.metaKey && !event.shiftKey && event.target instanceof HTMLCanvasElement) act('attack'); }} aria-label={(gameCatalog.eras.get(era)?.name??era)+'探索場景，方向鍵或 WASD 移動，左鍵攻擊，單按 Ctrl 閃避，E 採集'} />
      {!outcome && status === 'ready' && nearby && <ResourcePopup node={nearby} />}
      </div>
      {status === 'loading' && <p role="status">載入 2D 引擎中…</p>}
      {status === 'error' && <div className="save-actions"><p role="alert">{error}</p><button onClick={() => { if (!window.confirm('重新載入將清除本次未結算成果，確定？')) return; const fresh=startExpedition(expeditionRef.current.playerId,map); expeditionRef.current=fresh;setExpedition(fresh); combatRef.current=null;setCombat(null);setStatus('loading');setError('');setPoint(null);setNearbyId(null);setAttempt(value=>value+1); }}>重新載入場景</button><a className="explore-return" href={routeHref('home')} onClick={event=>{if(!window.confirm('放棄尚未結算的探索並返回據點？'))event.preventDefault();}}>放棄本次探索</a></div>}
      {!outcome && <div className="explore-controls">
        <VirtualJoystick disabled={!alive || status !== 'ready'} onDirections={onDirections} />
        <div className="gather-controls">
          <p aria-live="polite">{nearby ? '附近：' + nearby.label + ' ×' + nearby.quantity : '靠近資源點即可採集'}</p>
          <button type="button" className="character-primary" disabled={!canGather} onClick={gather}>{save.busy ? '儲存中…' : '採集資源（E）'}</button>
          <small className="muted">本次已採集 {map.resources.filter((node) => gatheredIds?.includes(node.id)).length} / {map.resources.length} 處</small>
        </div>
      </div>}
      {!outcome && combat && state && <CombatControls combat={combat} baseAttack={state.character.stats.attack} ready={status==='ready'} act={act} />}
      {combat && <ExpeditionPanel expedition={expedition} outcome={outcome} committed={committed} busy={save.busy} mastery={combat.mastery} initial={initialMastery} settle={()=>void settle()} />}
      {!committed && outcome && save.error && <button type="button" disabled={save.busy} onClick={()=>void save.reload()}>重新讀取存檔（保留待結算內容）</button>}
      <LootNotifications notices={notices} />
      {save.error && <p role="alert" className="save-error">{save.error}</p>}
      {save.message && <p role="status">{save.message}</p>}
      {point && <small className="muted">檢視座標 X {point.x} / Y {point.y}</small>}
      <p className="muted">拖曳搖桿移動；電腦點擊畫布後使用 WASD／方向鍵，靠近資源按 E 或採集按鈕；滑鼠左鍵攻擊、單按 Ctrl（放開觸發）閃避。請撤離或戰敗結算後再離開；直接刷新或瀏覽器返回可能失去未結算進度。</p>
    </div>
  );
}
