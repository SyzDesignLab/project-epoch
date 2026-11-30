import {gameCatalog} from '../data/catalog';
import {NpcDialoguePanel} from '../features/npc/components/NpcDialoguePanel';
import { navigation, routeHref } from '../app/navigation';
import type { useLocalSave } from '../features/save/useLocalSave';
import { Panel } from '../components/ui/Panel';

export function HomePage({ save }: { save: ReturnType<typeof useLocalSave> }) {
  return (
    <div className="page-stack">
      <section className="hero">
        <span className="eyebrow">EPOCH / 0001</span>
        <h1>文明的起點</h1>
        <p>跨越失落的紀元，尋找未知的資源與故事。</p>
        <span className="preview-tag">{save.slot?.kind==='valid'?gameCatalog.eras.get(save.slot.envelope.state.civilization.currentEra)?.name:'原始時代'} · 概念預覽</span>
      </section>
      <Panel>
        {save.busy ? <p role="status">讀取角色中…</p> : save.slot?.kind === 'valid' ? (
          <><h2>歡迎回來，{save.slot.envelope.state.character.name}</h2><p>Lv. {save.slot.envelope.state.character.level} · HP {save.slot.envelope.state.character.stats.health}/{save.slot.envelope.state.character.stats.maxHealth}</p><a className="action-link" href={routeHref('character')}>查看角色</a> · <a href={routeHref('civilization')}>紀元通道</a></>
        ) : save.slot?.kind === 'empty' ? (
          <><h2>開啟你的旅程</h2><p>建立你的第一個角色。</p><a className="action-link" href={routeHref('character')}>前往建立角色 →</a></>
        ) : <><h2>存檔需要處理</h2><p>未能載入進度，請前往設定。</p><a href={routeHref('settings')}>前往設定</a></>}
      </Panel>
      {save.slot?.kind==='valid'&&<NpcDialoguePanel key={save.slot.envelope.state.character.id} state={save.slot.envelope.state} save={save}/>}
      <Panel>
        <h2>旅程入口</h2>
        <p className="muted">選擇一個系統查看開發方向。目前可建立角色、管理背包與存檔，並預覽 2D 探索場景。</p>
        <div className="portal-grid">
          {navigation.filter((entry) => entry.id !== 'home').map((entry) => (
            <a className="portal" key={entry.id} href={routeHref(entry.id)}>
              <span aria-hidden="true" className="portal-icon">{entry.icon}</span>
              <strong>{entry.label}</strong>
              <span className="muted">{entry.description}</span>
              <small>介面入口 →</small>
            </a>
          ))}
        </div>
      </Panel>
    </div>
  );
}
