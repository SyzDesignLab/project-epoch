import { SmithingStatus } from '../../crafting/components/SmithingStatus';
import { emptyMastery, effectiveStats, masteryKeys, masteryBonus } from '../../../core/progression/mastery';
import type { GameState } from '../../../core/model/gameState';
import { Panel } from '../../../components/ui/Panel';
import { gameCatalog } from '../../../data/catalog';

export function CharacterProfile({ state }: { state: GameState }) {
  const { character, civilization, currency } = state;
  const { stats } = character;
  const mastery = character.mastery ?? emptyMastery;
  const effective = effectiveStats(stats.attack,mastery);
  const labels = {running:'奔跑',attackSpeed:'攻擊速度',attackPower:'攻擊力',dodge:'閃避'};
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
        <div><dt>攻擊力</dt><dd>{effective.attack}（基礎 {stats.attack}）</dd></div>
        <div><dt>防禦力</dt><dd>{stats.defense}</dd></div>
        <div><dt>貨幣</dt><dd>{currency}</dd></div>
      </dl>
      <h3>已保存的技能熟練度</h3><p>移速 {effective.speed.toFixed(1)} · 攻擊間隔 {Math.round(effective.attackInterval)}ms</p>
      {masteryKeys.map(key=><div className="mastery-row" key={key}><span>{labels[key]} {mastery[key]}/100（{key==='dodge'?'冷卻 −':'+'}{(masteryBonus(mastery,key)*100).toFixed(1)}%{key==='dodge'?' / 距離 +'+(masteryBonus(mastery,key)*50).toFixed(1)+'%':''}）</span><progress aria-label={labels[key]+'熟練度'} value={mastery[key]} max={100}/></div>)}
      <SmithingStatus state={state}/>
      <details className="character-id"><summary>進階識別資訊（開發用）</summary><p className="muted">本機角色 ID，用於存檔及資料關聯，並非登入憑證。</p><p>{character.id}</p></details>
      <p className="muted">目前顯示實際存檔屬性；探索中的戰鬥 HP 為暫時值；技能熟練度於探索結算時保存。角色等級經驗尚未開放。</p>
    </Panel>
  );
}
