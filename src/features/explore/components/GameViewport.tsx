import { useCallback, useEffect, useRef, useState } from 'react';
import { SPAWN_POINT, type WorldPoint } from '../../../game/config/dimensions';
import { directionFromKey, type Direction } from '../../../game/systems/movement';
import { gatherResource, nearestResource, renewPrimitiveResources } from '../../../game/systems/gathering';
import { primitiveResources } from '../../../data/resourceNodes';
import { gameCatalog } from '../../../data/catalog';
import type { useLocalSave } from '../../save/useLocalSave';
import type { EnemyMode } from '../../../game/systems/enemyAI';
import { startCombat, type CombatAction, type CombatState } from '../../../game/systems/combat';
import { emptyMastery, mergeMastery } from '../../../core/progression/mastery';
import type { Character } from '../../../core/model/character';
import { CombatControls } from './CombatControls';
import { ExplorationStatus } from './ExplorationStatus';
import { ResourcePopup } from './ResourcePopup';
import { LootNotifications, useLootNotifications } from './LootNotifications';
import { VirtualJoystick } from './DirectionControls';

export function GameViewport({ playerName, save }: { playerName: string; save: ReturnType<typeof useLocalSave> }) {
  const { notices, notify } = useLootNotifications();
  const soloCtrl = useRef<string | null>(null);
  const actionQueue = useRef(new Set<CombatAction>());
  const characterRef = useRef<Character | undefined>(undefined);
  const [combat, setCombat] = useState<CombatState | null>(null);
  const held = useRef(new Map<string, Direction>());
  const stick = useRef<readonly Direction[]>([]);
  const position = useRef<WorldPoint>(SPAWN_POINT);
  const gathered = useRef<readonly string[]>([]);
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
  const alive = !combat || combat.health.current > 0;
  const gatheredIds = state?.gatheredResourceIds;
  const nearby = primitiveResources.find((node) => node.id === nearbyId && !gatheredIds?.includes(node.id));
  const allDepleted = primitiveResources.every((node) => gatheredIds?.includes(node.id));
  const canGather = alive && status === 'ready' && !save.busy && state?.civilization.currentEra === 'primitive' && Boolean(nearby);
  const onDirections = useCallback((directions: readonly Direction[]) => { stick.current = directions; }, []);

  useEffect(() => { gathered.current = gatheredIds ?? []; }, [gatheredIds]);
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
    position.current = SPAWN_POINT;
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
        readCharacter: () => { if (!characterRef.current) throw new Error('角色尚未載入'); return characterRef.current; },
        readActions: () => { const next = new Set(actionQueue.current); actionQueue.current.clear(); return next; },
        onCombat: (next) => { if (active) setCombat(next); },
        onEnemyMode: (mode) => { if (active) setEnemyMode(mode); },
        readDirections: () => new Set([...held.current.values(), ...stick.current]),
        readGathered: () => gathered.current,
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
  }, [attempt, playerName]);

  function act(action: CombatAction) { if (status === 'ready' && alive) actionQueue.current.add(action); }
  function checkpoint() {
    if (!combat || !state || save.busy) return;
    const earned = combat.mastery;
    void save.mutateState(current => ({ ...current, character: { ...current.character, mastery: mergeMastery(current.character.mastery ?? emptyMastery, earned) } }), '熟練度已保存。');
  }
  function gather() {
    if (!alive || status !== 'ready' || save.busy || !state || state.civilization.currentEra !== 'primitive') return;
    const location = position.current;
    const node = nearestResource(location, state.gatheredResourceIds ?? []);
    if (!node) return;
    void save.mutateState((current) => gatherResource(current, gameCatalog, node.id, location),
      '已採集 ' + node.label + ' ×' + node.quantity + '，並自動存檔。', () => notify(node.label, node.quantity));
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
      if (status !== 'ready' || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key.toLowerCase() === 'e') { event.preventDefault(); if (!event.repeat) gather(); return; }
      const direction = directionFromKey(event.key);
      if (!direction) return;
      event.preventDefault();
      held.current.set('key:' + event.code, direction);
    }} onKeyUp={(event) => {
      if (event.key === 'Control') { if (soloCtrl.current === event.code) act('dodge'); soloCtrl.current = null; return; }
      if (directionFromKey(event.key)) { event.preventDefault(); held.current.delete('key:' + event.code); }
    }}>
      {state && <ExplorationStatus character={state.character} mode={enemyMode} health={combat?.health ?? startCombat(state.character).health} />}
      <div className="explore-map-wrap">
      <div className="phaser-frame" ref={root} tabIndex={0} onPointerDown={(event) => { event.currentTarget.focus({ preventScroll: true }); soloCtrl.current = null; if (event.pointerType === 'mouse' && event.button === 0 && !event.ctrlKey && !event.altKey && !event.metaKey && !event.shiftKey && event.target instanceof HTMLCanvasElement) act('attack'); }} aria-label="原始時代探索場景，方向鍵或 WASD 移動，左鍵攻擊，單按 Ctrl 閃避，E 採集" />
      {status === 'ready' && nearby && <ResourcePopup node={nearby} />}
      </div>
      {status === 'loading' && <p role="status">載入 2D 引擎中…</p>}
      {status === 'error' && <div className="save-actions"><p role="alert">{error}</p><button onClick={() => { setStatus('loading'); setError(''); setPoint(null); setNearbyId(null); setAttempt((value) => value + 1); }}>重新載入場景</button></div>}
      <div className="explore-controls">
        <VirtualJoystick disabled={!alive || status !== 'ready'} onDirections={onDirections} />
        <div className="gather-controls">
          <p aria-live="polite">{nearby ? '附近：' + nearby.label + ' ×' + nearby.quantity : '靠近資源點即可採集'}</p>
          <button type="button" className="character-primary" disabled={!canGather} onClick={gather}>{save.busy ? '儲存中…' : '採集資源（E）'}</button>
          <small className="muted">已採集 {primitiveResources.filter((node) => gatheredIds?.includes(node.id)).length} / {primitiveResources.length} 處</small>
        </div>
      </div>
      {combat && state && <CombatControls combat={combat} saved={state.character.mastery ?? emptyMastery} baseAttack={state.character.stats.attack} ready={status==='ready'} busy={save.busy} act={act} checkpoint={checkpoint} />}
      {!alive && <div className="save-actions"><p role="alert">本次戰鬥失敗。可先保存熟練度，再重新進入測試。</p><button type="button" disabled={save.busy} onClick={() => { if (window.confirm('重新開始會捨棄尚未保存的熟練度，確定？')) { setCombat(null); setStatus('loading'); setNearbyId(null); setAttempt(v=>v+1); } }}>重新開始戰鬥</button></div>}
      {alive && allDepleted && <div className="save-actions"><button type="button" disabled={save.busy} onClick={() => void save.mutateState(renewPrimitiveResources, '本區資源已更新，原有物品保留。')}>重新整理本區資源</button></div>}
      <LootNotifications notices={notices} />
      {save.error && <p role="alert" className="save-error">{save.error}</p>}
      {save.message && <p role="status">{save.message}</p>}
      {point && <small className="muted">檢視座標 X {point.x} / Y {point.y}</small>}
      <p className="muted">拖曳搖桿移動；電腦點擊畫布後使用 WASD／方向鍵，靠近資源按 E 或採集按鈕；滑鼠左鍵攻擊、單按 Ctrl（放開觸發）閃避。離開前請保存熟練度。</p>
    </div>
  );
}
