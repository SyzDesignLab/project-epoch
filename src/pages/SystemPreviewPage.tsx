import { navigation, routeHref, type RouteId } from '../app/navigation';
import { Panel } from '../components/ui/Panel';

export function SystemPreviewPage({ route }: { route: Exclude<RouteId, 'home'> }) {
  const entry = navigation.find((item) => item.id === route);
  if (!entry) return null;
  return (
    <div className="page-stack">
      <div className="page-heading">
        <span className="eyebrow">SYSTEM / {route.toUpperCase()}</span>
        <h1>{entry.label}</h1>
        <p className="muted">{entry.description}</p>
      </div>
      <Panel>
        <span className="preview-tag">尚未開放</span>
        <h2>系統開發中</h2>
        <p>此頁僅為導航與版面預留。實際遊戲資料與功能將於後續批次加入。</p>
        <a className="action-link" href={routeHref('home')}>返回據點</a>
      </Panel>
    </div>
  );
}
