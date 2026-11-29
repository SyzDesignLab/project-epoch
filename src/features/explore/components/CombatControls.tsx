import type { CombatAction, CombatState } from '../../../game/systems/combat';
import { effectiveStats, effectiveDodge, masteryKeys, masteryBonus, type Mastery } from '../../../core/progression/mastery';

const labels = { running: '奔跑', attackSpeed: '攻擊速度', attackPower: '攻擊力', dodge: '閃避' };
export function CombatControls({ combat, saved, baseAttack, busy, ready, act, checkpoint }: {
  combat: CombatState; saved: Mastery; baseAttack: number; busy: boolean; ready: boolean;
  act: (action: CombatAction) => void; checkpoint: () => void;
}) {
  const stats = effectiveStats(baseAttack,combat.mastery);
  const dodge = effectiveDodge(combat.mastery);
  const pending = masteryKeys.some(key => combat.mastery[key] > saved[key]);
  return <div className="combat-controls">
    <div className="combat-buttons">
      <button type="button" className="character-primary" disabled={!ready || combat.health.current === 0} onClick={() => act('attack')}>攻擊（左鍵）</button>
      <button type="button" className="character-primary" disabled={!ready || combat.health.current === 0} onClick={() => act('dodge')}>閃避（Ctrl）</button>
    </div>
    <p role="status">{combat.event || '靠近敵人後攻擊；注意敵人蓄力提示。'}</p>
    <small>敵人 HP {combat.enemy.health.current}/{combat.enemy.health.max} · 移速 {stats.speed.toFixed(1)} · 攻擊 {stats.attack} · 攻擊間隔 {Math.round(stats.attackInterval)}ms · 閃避冷卻 {Math.round(dodge.cooldown)}ms · 最遠 { (dodge.speed * 0.2).toFixed(1) }px</small>
    <details><summary>技能熟練度</summary>
      {masteryKeys.map(key => <div className="mastery-row" key={key}><span>{labels[key]} {combat.mastery[key]}/100（{key==='dodge'?'冷卻 −':'+'}{(masteryBonus(combat.mastery,key)*100).toFixed(1)}%{key==='dodge'?' / 距離 +'+(masteryBonus(combat.mastery,key)*50).toFixed(1)+'%':''}）</span><progress aria-label={labels[key]+'熟練度'} max={100} value={combat.mastery[key]} /></div>)}
      <button type="button" className="character-primary" disabled={busy || !pending} onClick={checkpoint}>保存熟練度</button>
      <p className="muted">熟練度需在離開或重試前手動保存；本次戰鬥 HP 暫不寫入存檔。{pending?'有尚未保存的熟練度。':'目前沒有待保存熟練度。'}</p>
    </details>
  </div>;
}
