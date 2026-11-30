import { GameShell } from '../components/layout/GameShell';
import { HomePage } from '../pages/HomePage';
import { CharacterPage } from '../pages/CharacterPage';
import { ExplorePage } from '../pages/ExplorePage';
import { InventoryPage } from '../pages/InventoryPage';
import { CodexPage } from '../pages/CodexPage';
import { QuestsPage } from '../pages/QuestsPage';
import { ShopPage } from '../pages/ShopPage';
import { WorkshopPage } from '../pages/WorkshopPage';
import { SettingsPage } from '../pages/SettingsPage';
import { SystemPreviewPage } from '../pages/SystemPreviewPage';
import { useLocalSave } from '../features/save/useLocalSave';
import { useRoute } from './useRoute';

export function App() {
  const route = useRoute();
  const save = useLocalSave();
  return (
    <GameShell active={route}>
      {route === 'home' ? <HomePage save={save} /> :
        route === 'character' ? <CharacterPage save={save} /> :
        route === 'explore' ? <ExplorePage save={save} /> :
        route === 'inventory' ? <InventoryPage save={save} /> :
        route === 'codex' ? <CodexPage save={save} /> :
        route === 'crafting' ? <WorkshopPage save={save} /> :
        route === 'shop' ? <ShopPage save={save} /> :
        route === 'quests' ? <QuestsPage save={save} /> :
        route === 'settings' ? <SettingsPage save={save} /> :
        <SystemPreviewPage route={route} />}
    </GameShell>
  );
}
