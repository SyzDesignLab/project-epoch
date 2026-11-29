import type { Health } from '../../../game/systems/health';
import type { Character } from '../../../core/model/character';
import type { EnemyMode } from '../../../game/systems/enemyAI';

const labels: Record<EnemyMode, string> = { patrol: '敵人巡邏中', chase: '警戒：敵人正在追蹤你', return: '敵人返回領地', defeated: '敵人已擊敗' };

export function ExplorationStatus({ character, mode, health }: { character: Character; mode: EnemyMode; health: Health }) {
  return <div className="exploration-status">
    <div className="exploration-hp">
      <span>{character.name} · Lv.{character.level}</span>
      <label>HP {health.current} / {health.max}<progress value={health.current} max={health.max} /></label>
    </div>
    <span role="status" className={mode === 'chase' ? 'enemy-alert' : 'muted'}>{labels[mode]}</span>
  </div>;
}
