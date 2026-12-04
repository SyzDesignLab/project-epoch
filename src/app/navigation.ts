export const navigation = [
  { id: 'home', label: '據點', icon: '⌂', description: '你的文明旅程起點' },
  { id: 'character', label: '角色', icon: '◉', description: '建立角色與查看角色屬性。' },
  { id: 'explore', label: '探索', icon: '◇', description: '前往未知區域，尋找物資與秘密。' },
  { id: 'inventory', label: '倉庫', icon: '▣', description: '管理探索獲得的材料與裝備。' },
  { id: 'codex', label: '圖鑑', icon: '▥', description: '收藏取得過的物品與已學配方。' },
  { id: 'crafting', label: '工坊', icon: '⚒', description: '研究圖紙，組合材料與製造商品。' },
  { id: 'shop', label: '商店', icon: '▤', description: '經營店鋪與販售商品。' },
  { id: 'civilization', label: '文明', icon: '◈', description: '研究科技與解鎖新時代。' },
  { id: 'quests', label: '任務', icon: '✧', description: '追尋 NPC 故事與隱藏事件。' },
  { id: 'settings', label: '設定', icon: '⚙', description: '本機存檔與備份管理。' },
] as const;

import {releaseChannel} from '../core/release/channel';
export type RouteId = (typeof navigation)[number]['id']|'eve-lab'|'raptor-lab';

export function routeFromHash(hash: string): RouteId {
  if(hash==='#/raptor-lab'&&releaseChannel==='dev')return 'raptor-lab';
  if(hash==='#/eve-lab'&&releaseChannel==='dev')return 'eve-lab';
  return navigation.find((entry) => hash === '#/' + entry.id)?.id ?? 'home';
}

export function routeHref(route: RouteId): string {
  return '#/' + route;
}
