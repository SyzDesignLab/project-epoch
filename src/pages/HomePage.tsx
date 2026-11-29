import { navigation, routeHref } from '../app/navigation';
import { Panel } from '../components/ui/Panel';

export function HomePage() {
  return (
    <div className="page-stack">
      <section className="hero">
        <span className="eyebrow">EPOCH / 0001</span>
        <h1>文明的起點</h1>
        <p>跨越失落的紀元，尋找未知的資源與故事。</p>
        <span className="preview-tag">原始時代 · 概念預覽</span>
      </section>
      <Panel>
        <h2>旅程入口</h2>
        <p className="muted">選擇一個系統查看開發方向。目前尚未開放遊戲玩法。</p>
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
