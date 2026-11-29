import { ItemIcon } from '../../../components/ui/ItemIcon';
import type { ResourceNode } from '../../../data/resourceNodes';
import { gameCatalog } from '../../../data/catalog';
import { categoryIcons, categoryLabels } from '../../inventory/logic/presentation';

export function ResourcePopup({ node }: { node: ResourceNode }) {
  const definition = gameCatalog.items.get(node.itemId);
  if (!definition) return null;
  return (
    <aside className="resource-popup" aria-label="附近資源詳情" role="status">
      <strong className="item-art-row"><ItemIcon id={definition.id} fallback={categoryIcons[definition.category]} size={28} />{definition.name} ×{node.quantity}</strong>
      <span>普通 · {categoryLabels[definition.category]}</span>
      <span>來源：{gameCatalog.eras.get(definition.originEra)?.name}</span>
      <span>徒手採集 · 按 E 或採集按鈕</span>
    </aside>
  );
}
