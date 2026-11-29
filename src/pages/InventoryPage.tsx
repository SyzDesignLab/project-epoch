import { Panel } from '../components/ui/Panel';
import { routeHref } from '../app/navigation';
import { InventoryPanel } from '../features/inventory/components/InventoryPanel';
import type { useLocalSave } from '../features/save/useLocalSave';

export function InventoryPage({ save }: { save: ReturnType<typeof useLocalSave> }) {
  const { slot, busy, message, error } = save;
  return (
    <div className="page-stack">
      <div className="page-heading">
        <span className="eyebrow">SYSTEM / INVENTORY</span>
        <h1>背包</h1>
        <p className="muted">管理旅程中獲得的物品。</p>
      </div>
      {busy && <p role="status">讀取或儲存中…</p>}
      {error && <p role="alert" className="save-error">{error}</p>}
      {message && <p role="status">{message}</p>}
      {slot?.kind === 'valid' && <InventoryPanel key={slot.envelope.state.character.id} state={slot.envelope.state} busy={busy} error={error} message={message} mutate={save.mutateState} />}
      {slot?.kind === 'empty' && !busy && <Panel><h2>尚未建立角色</h2><a className="action-link" href={routeHref('character')}>前往建立角色</a></Panel>}
      {(!slot || slot.kind === 'invalid') && !busy && <Panel><h2>無法讀取背包</h2><a href={routeHref('settings')}>前往設定重新讀取或還原</a></Panel>}
    </div>
  );
}
