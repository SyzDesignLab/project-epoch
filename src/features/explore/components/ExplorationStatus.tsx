import type { Character } from '../../../core/model/character';
import type { EnemyMode } from '../../../game/systems/enemyAI';

const labels: Record<EnemyMode, string> = { patrol: '敵人巡邏中', chase: '警戒：敵人正在追蹤你', return: '敵人返回領地', defeated: '敵人已擊敗' };

export function ExplorationStatus({ character, mode }: { character: Character; mode: EnemyMode }) {
  return <div className="exploration-status">
    <div className="exploration-hp">
      <span>{character.name} · Lv.{character.level}</span>
      <label>HP {character.stats.health} / {character.stats.maxHealth}<progress value={character.stats.health} max={character.stats.maxHealth} /></label>
    </div>
    <span role="status" className={mode === 'chase' ? 'enemy-alert' : 'muted'}>{labels[mode]}</span>
  </div>;
}
