import { GameShell } from '../components/layout/GameShell';
import { HomePage } from '../pages/HomePage';
import { SystemPreviewPage } from '../pages/SystemPreviewPage';
import { useRoute } from './useRoute';

export function App() {
  const route = useRoute();
  return (
    <GameShell active={route}>
      {route === 'home' ? <HomePage /> : <SystemPreviewPage route={route} />}
    </GameShell>
  );
}
