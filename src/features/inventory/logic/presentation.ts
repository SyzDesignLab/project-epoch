import type { Catalog } from '../../../core/model/catalog';
import type { ItemDefinition, ItemInstance, Rarity, EffectKind } from '../../../core/model/item';

export const categoryLabels: Record<ItemDefinition['category'], string> = {
  material: '材料', consumable: '消耗品', weapon: '武器', armor: '防具', tool: '工具', blueprint: '圖紙', decoration: '裝飾', accessory:'飾品',
};
export const rarityLabels: Record<Rarity, string> = {
  common: '普通', uncommon: '優良', rare: '稀有', epic: '史詩', legendary: '傳說', anomaly: '異常',
};
export const effectLabels: Record<EffectKind, string> = {
  attack: '攻擊', defense: '防禦', heal: '治療', burn: '燃燒', durability: '耐久',
};
export const categoryIcons: Record<ItemDefinition['category'], string> = {
  material: '◆', consumable: '✚', weapon: '⚔', armor: '⬡', tool: '⚒', blueprint: '▤', decoration: '✧', accessory:'◇',
};

export function filterInventory(items: readonly ItemInstance[], catalog: Catalog, query: string, category: string, rarity: string): ItemInstance[] {
  const term = query.trim().normalize('NFC').toLowerCase();
  return items.filter((item) => {
    const definition = catalog.items.get(item.definitionId);
    if (!definition) return false;
    return (category === 'all' || definition.category === category) &&
      (rarity === 'all' || item.rarity === rarity) &&
      (!term || [definition.name, item.customName ?? '', item.definitionId].some((value) => value.normalize('NFC').toLowerCase().includes(term)));
  });
}

/** Display groups preserve first-seen definition order, without mutating saved stacks. */
export function groupInventory(items:readonly ItemInstance[]):ItemInstance[]{
 const groups=new Map<ItemInstance['definitionId'],ItemInstance[]>();
 for(const item of items){
  const group=groups.get(item.definitionId);
  if(group)group.push(item);else groups.set(item.definitionId,[item]);
 }
 return [...groups.values()].flatMap(group=>group.sort((a,b)=>b.quantity-a.quantity));
}
