import type {Catalog} from '../model/catalog';
import type {GameState} from '../model/gameState';
import type {ItemDefinitionId,ItemInstanceId} from '../model/ids';
import type {ItemInstance,Rarity,Workmanship} from '../model/item';
import {npcStock,baseSellValues} from '../../data/npcShop';
import {addItems,removeItems,createItemId,type ItemIdFactory} from '../inventory/operations';
import {validateGameState} from '../validation/gameState';
const rarityFactor:Record<Rarity,number>={common:100,uncommon:125,rare:160,epic:220,legendary:300,anomaly:400};
const gradeFactor:Record<Workmanship['grade'],number>={rough:60,imperfect:80,flawless:100,masterwork:120};
export const MAX_TRADE_QUANTITY=99;
export function sellUnitPrice(item:ItemInstance,catalog:Catalog):number{
 const definition=catalog.items.get(item.definitionId),base=baseSellValues[item.definitionId];
 if(!definition?.tradeable||definition.category==='blueprint'||!base)return 0;
 const bonus=item.effects.reduce((sum,e)=>sum+Math.max(0,e.value),0);
 return Math.max(1,Math.floor(base*rarityFactor[item.rarity]/100*(item.workmanship?gradeFactor[item.workmanship.grade]:100)/100+Math.min(base,bonus)));
}
export function buyOffers(state:GameState,catalog:Catalog){
 return npcStock.filter(offer=>{
 const d=catalog.items.get(offer.id);
 return d?.tradeable&&(d.category==='material'||d.category==='decoration')&&state.civilization.unlockedEraIds.includes(d.requiredUseEra);
 }).map(offer=>({...offer,remaining:offer.stock-(state.npcPurchased?.[offer.id]??0),maximum:Math.min(MAX_TRADE_QUANTITY,offer.stock-(state.npcPurchased?.[offer.id]??0),Math.floor(state.currency/offer.price))}));
}
function check(state:GameState,catalog:Catalog,count:number,maximum=MAX_TRADE_QUANTITY){
 if(validateGameState(state,catalog).length)throw new Error('角色資料無效。');
 if(!Number.isSafeInteger(count)||count<1||count>maximum)throw new Error('交易數量無效。');
}
export function buyNpc(state:GameState,catalog:Catalog,id:ItemDefinitionId,count:number,generate:ItemIdFactory=createItemId):GameState{
 check(state,catalog,count);
 const offer=buyOffers(state,catalog).find(x=>x.id===id);
 if(!offer||count>offer.maximum)throw new Error('商品不存在、庫存不足或貨幣不足。');
 const next=addItems(state,catalog,{definitionId:id,quantity:count,rarity:'common',effects:[]},generate);
 return {...next,currency:state.currency-offer.price*count,npcPurchased:{...state.npcPurchased,[id]:(state.npcPurchased?.[id]??0)+count}};
}
export function sellNpc(state:GameState,catalog:Catalog,id:ItemInstanceId,count:number):GameState{
 check(state,catalog,count,Number.MAX_SAFE_INTEGER);
 const item=state.inventory.find(x=>x.id===id);
 const price=item?sellUnitPrice(item,catalog):0;
 if(!item||!price||count>item.quantity)throw new Error('物品不可出售或數量不足。');
 const currency=state.currency+price*count;
 if(!Number.isSafeInteger(currency))throw new Error('貨幣超過上限。');
 return {...removeItems(state,catalog,id,count),currency};
}
