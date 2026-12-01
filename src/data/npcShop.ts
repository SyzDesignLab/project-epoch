import type {ItemDefinitionId} from '../core/model/ids';
export const baseSellValues:Readonly<Partial<Record<ItemDefinitionId,number>>> = {
 'item.stone':2,'item.wood':2,'item.fiber':1,'item.resin':3,'item.flint':3,
 'item.clay':2,'item.berries':2,'item.fern_shoot':2,'item.bone':4,'item.dinosaur_meat':5,
 'item.wood_table':8,'item.stone_stool':5,'item.fern_planter':6,
 'item.bone_blade':16,'item.stone_blade':8,'item.stone_axe':10,'item.stone_shovel':10,'item.stone_pickaxe':12,'item.roasted_meat':7,
};

const stockDefinitions = [
 {id:'item.stone',stock:30},{id:'item.wood',stock:30},
 {id:'item.fiber',stock:30},{id:'item.resin',stock:10},
 {id:'item.flint',stock:10},{id:'item.berries',stock:15},
 {id:'item.wood_table',stock:4},{id:'item.stone_stool',stock:6},{id:'item.fern_planter',stock:4},
] as const satisfies readonly {id:ItemDefinitionId;stock:number}[];

/** Common, unmodified NPC goods cost 150% of their sell value, rounded up to whole coins. */
export const NPC_BUY_MULTIPLIER=1.5;
export const npcStock=stockDefinitions.map(offer=>({...offer,price:Math.ceil(baseSellValues[offer.id]!*NPC_BUY_MULTIPLIER)}));
