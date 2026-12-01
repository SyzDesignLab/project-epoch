import type { ItemDefinition } from '../core/model/item';

const primitive = { originEra: 'primitive', requiredUseEra: 'primitive', tradeable: true } as const;

/** Small provisional catalog for model validation, not final balance or artwork. */
export const itemDefinitions: readonly ItemDefinition[] = [
  { ...primitive, id:'item.wood_table', name:'遠古木桌', category:'decoration', maxStack:1 },
  { ...primitive, id:'item.stone_stool', name:'石製矮凳', category:'decoration', maxStack:1 },
  { ...primitive, id:'item.fern_planter', name:'蕨類盆栽', category:'decoration', maxStack:1 },
  { ...primitive, id: 'item.resin', name: '樹脂', category: 'material', maxStack: 99 },
  { ...primitive, id: 'item.stone', name: '石頭', category: 'material', maxStack: 99 },
  { ...primitive, id: 'item.wood', name: '遠古木', category: 'material', maxStack: 99 },
  { ...primitive, id: 'item.bone', name: '恐龍骨', category: 'material', maxStack: 99 },
  { ...primitive, id: 'item.fiber', name: '植物纖維', category: 'material', maxStack: 99 },
  { ...primitive, id: 'item.dinosaur_meat', name: '恐龍肉', category: 'material', maxStack: 99 },
  { ...primitive, id: 'item.flint', name: '燧石', category: 'material', maxStack: 99 },
  { ...primitive, id: 'item.clay', name: '黏土', category: 'material', maxStack: 99 },
  { ...primitive, id: 'item.berries', name: '遠骨漿果', category: 'material', maxStack: 99 },
  { ...primitive, id: 'item.fern_shoot', name: '蕨類嫩芽', category: 'material', maxStack: 99 },
  { ...primitive, id: 'item.stone_blade', name: '石刀', category: 'weapon', maxStack: 1, baseEffects: [{ kind: 'attack', value: 5 }, { kind: 'durability', value: 20 }] },
  { ...primitive, id: 'item.stone_axe', name: '石斧', category: 'tool', maxStack: 1, baseEffects: [{ kind: 'attack', value: 3 }, { kind: 'durability', value: 20 }] },
  { ...primitive, id: 'item.roasted_meat', name: '烤恐龍肉', category: 'consumable', maxStack: 20 },
  { ...primitive, id:'item.bone_blade',name:'骨鳴刃',category:'weapon',maxStack:1,baseEffects:[{kind:'attack',value:8},{kind:'durability',value:24}] },
  { ...primitive, id:'item.blueprint_bone_blade',name:'骨鳴刃圖紙',category:'blueprint',maxStack:1,recipeId:'recipe.bone_blade',tradeable:false },
  { ...primitive, id: 'item.blueprint_blade', name: '石刀圖紙', category: 'blueprint', maxStack: 1, recipeId: 'recipe.stone_blade', tradeable: false },
  { ...primitive, id: 'item.blueprint_axe', name: '石斧圖紙', category: 'blueprint', maxStack: 1, recipeId: 'recipe.stone_axe', tradeable: false },
  { ...primitive, id: 'item.blueprint_roast', name: '烤肉配方', category: 'blueprint', maxStack: 1, recipeId: 'recipe.roasted_meat', tradeable: false },
  { ...primitive, id:'item.stone_shovel', name:'石鏟', category:'tool', maxStack:1, baseEffects:[{kind:'attack',value:2},{kind:'durability',value:20}] },
  { ...primitive, id:'item.stone_pickaxe', name:'石鎬', category:'tool', maxStack:1, baseEffects:[{kind:'attack',value:4},{kind:'durability',value:24}] },
  { ...primitive, id:'item.blueprint_shovel', name:'石鏟圖紙', category:'blueprint', maxStack:1, recipeId:'recipe.stone_shovel', tradeable:false },
  { ...primitive, id:'item.blueprint_pickaxe', name:'石鎬圖紙', category:'blueprint', maxStack:1, recipeId:'recipe.stone_pickaxe', tradeable:false },
];
