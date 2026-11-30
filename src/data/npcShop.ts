import type {ItemDefinitionId} from '../core/model/ids';
export const npcStock = [
 {id:'item.stone',price:5,stock:30},{id:'item.wood',price:5,stock:30},
 {id:'item.fiber',price:4,stock:30},{id:'item.resin',price:8,stock:10},
 {id:'item.flint',price:8,stock:10},{id:'item.berries',price:5,stock:15},
] as const satisfies readonly {id:ItemDefinitionId;price:number;stock:number}[];
export const baseSellValues:Readonly<Partial<Record<ItemDefinitionId,number>>> = {
 'item.stone':2,'item.wood':2,'item.fiber':1,'item.resin':3,'item.flint':3,
 'item.clay':2,'item.berries':2,'item.bone':4,'item.dinosaur_meat':5,
 'item.stone_blade':8,'item.stone_axe':10,'item.roasted_meat':7,
};
