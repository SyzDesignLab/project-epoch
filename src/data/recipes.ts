import type { RecipeDefinition } from '../core/model/recipe';

export const recipeDefinitions: readonly RecipeDefinition[] = [
  {
    id: 'recipe.stone_blade', name: '石刀', smithingLevel: 0, blueprintRarity: 'common', blueprintId: 'item.blueprint_blade',
    requiredEra: 'primitive', ingredients: [
      { definitionId: 'item.stone', quantity: 2 },
      { definitionId: 'item.fiber', quantity: 1 },
    ],
    optionalMaterialSlots: 1, output: { definitionId: 'item.stone_blade', quantity: 1 },
    allowCustomName: true,
  },
  {
    id: 'recipe.stone_axe', name: '石斧', smithingLevel: 1, blueprintRarity: 'rare', blueprintId: 'item.blueprint_axe',
    requiredEra: 'primitive', ingredients: [
      { definitionId: 'item.stone', quantity: 2 },
      { definitionId: 'item.wood', quantity: 1 },
    ],
    optionalMaterialSlots: 1, output: { definitionId: 'item.stone_axe', quantity: 1 },
    allowCustomName: true,
  },
  {
    id: 'recipe.roasted_meat', name: '烤恐龍肉', blueprintRarity: 'uncommon', blueprintId: 'item.blueprint_roast',
    requiredEra: 'primitive', ingredients: [{ definitionId: 'item.dinosaur_meat', quantity: 1 }],
    optionalMaterialSlots: 1, output: { definitionId: 'item.roasted_meat', quantity: 1 },
    allowCustomName: true,
  },
  {id:'recipe.bone_blade',name:'骨鳴刃',smithingLevel:1,blueprintRarity:'epic',blueprintId:'item.blueprint_bone_blade',requiredEra:'primitive',ingredients:[{definitionId:'item.bone',quantity:3},{definitionId:'item.stone',quantity:2},{definitionId:'item.fiber',quantity:2}],optionalMaterialSlots:0,output:{definitionId:'item.bone_blade',quantity:1},allowCustomName:true},
];
