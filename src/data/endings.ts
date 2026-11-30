import type { EndingDefinition } from '../core/model/ending';
/** Provisional chapter-one epilogues; not the ending of all six eras. */
export const chapterEndings: readonly EndingDefinition[] = [
  {id:'pioneer',title:'文明的先行者',description:'踏入古文明，延續人類的探索之路。',epilogue:'紀元通道的光芒逐漸穩定。你帶著原始森林的記憶走向遺跡，而更遙遠的時代仍在等待。'},
  {id:'merchant',title:'繁榮的起點',description:'以交易與工藝建立跨越紀元的橋梁。',quest:'quest.merchant_supplies',epilogue:'朔將第一筆訂單的紀錄收進行囊。每一件由你親手製造的物品，都可能成為下一個文明的起點。'},
  {id:'echo',title:'失落紀元的迴響',description:'追尋澪所聽見的、來自不同時代的聲音。',quest:'quest.wanderer_echo',hidden:true,epilogue:'澪望著通道的藍光，終於記起那扇門的輪廓。你們尚未找到聲音的源頭，但已知道彼此並不孤單。'}
];
export function findEnding(id:unknown){return chapterEndings.find(e=>e.id===id);}
