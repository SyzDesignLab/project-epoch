import type { GameState } from '../../../core/model/gameState';
import { Panel } from '../../../components/ui/Panel';
import { gameCatalog } from '../../../data/catalog';

export function CharacterProfile({ state }: { state: GameState }) {
  const { character, civilization, currency } = state;
  const { stats } = character;
  const era = gameCatalog.eras.get(civilization.currentEra)?.name ?? civilization.currentEra;
  return (
    <Panel>
      <div className="character-create">
        <div className="character-avatar" aria-hidden="true">◈</div>
        <div className="character-intro">
          <span className="eyebrow">{era}</span>
          <h2>{character.name}</h2>
          <p>Lv. {character.level} · 經驗值 {character.experience}</p>
          <p className="muted">原始外觀為預留素材，尚無換裝功能。</p>
        </div>
      </div>
      {character.id === 'player.local_preview' && (
        <p className="muted">這是 Batch 004 的既有測試角色；保留其存檔與識別碼，未自動改寫。</p>
      )}
      <div className="health-summary">
        <span>生命值 HP</span><strong>{stats.health} / {stats.maxHealth}</strong>
        <progress aria-label="生命值" max={stats.maxHealth} value={stats.health} />
      </div>
      <dl className="character-stats">
        <div><dt>攻擊力</dt><dd>{stats.attack}</dd></div>
        <div><dt>防禦力</dt><dd>{stats.defense}</dd></div>
        <div><dt>貨幣</dt><dd>{currency}</dd></div>
      </dl>
      <details className="character-id"><summary>進階識別資訊（開發用）</summary><p className="muted">本機角色 ID，用於存檔及資料關聯，並非登入憑證。</p><p>{character.id}</p></details>
      <p className="muted">目前顯示實際存檔屬性；戰鬥與經驗成長機制尚未開放。</p>
    </Panel>
  );
}
