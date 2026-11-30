import type {Catalog} from '../model/catalog';
import type {GameState} from '../model/gameState';
import type {ItemInstanceId} from '../model/ids';
import type {Position,PlacedDecoration} from '../model/decoration';
import {validLayout} from './layout';
import {validateGameState} from '../validation/gameState';
import {addItems,removeItems,createItemId,type ItemIdFactory} from '../inventory/operations';
import {starterDecorations} from '../../data/decorations';
function checked(state:GameState,catalog:Catalog){
 if(validateGameState(state,catalog).length)throw new Error('店鋪或角色資料無效。');
 return state;
}
function checkLayout(layout:readonly PlacedDecoration[],catalog:Catalog){
 if(!validLayout(layout,catalog))throw new Error('無法擺放：超出店鋪、占用入口或與其他裝飾重疊。');
}
export function claimShopStarter(state:GameState,catalog:Catalog,generate:ItemIdFactory=createItemId):GameState{
 checked(state,catalog);
 if(state.shopStarterClaimed)throw new Error('已領取店鋪測試家具。');
 const next=starterDecorations.reduce((s,id)=>addItems(s,catalog,{definitionId:id,quantity:1,rarity:'common',effects:[]},generate),state);
 return checked({...next,shopStarterClaimed:true},catalog);
}
export function placeDecoration(state:GameState,catalog:Catalog,id:ItemInstanceId,position:Position):GameState{
 checked(state,catalog);
 const item=state.inventory.find(i=>i.id===id);
 const definition=item&&catalog.items.get(item.definitionId);
 if(!item||definition?.category!=='decoration'||definition.maxStack!==1||!state.civilization.unlockedEraIds.includes(definition.requiredUseEra))throw new Error('沒有可擺放的裝飾物。');
 const layout=[...(state.shopLayout??[]),{item,x:position.x,y:position.y,rotation:position.rotation}];
 checkLayout(layout,catalog);
 return checked({...removeItems(state,catalog,id,1),shopLayout:layout},catalog);
}
export function moveDecoration(state:GameState,catalog:Catalog,id:ItemInstanceId,position:Position):GameState{
 checked(state,catalog);
 if(!state.shopLayout?.some(p=>p.item.id===id))throw new Error('店鋪中沒有這個裝飾。');
 const layout=state.shopLayout.map(p=>p.item.id===id?{item:p.item,x:position.x,y:position.y,rotation:position.rotation}:p);
 checkLayout(layout,catalog);
 return checked({...state,shopLayout:layout},catalog);
}
export function retrieveDecoration(state:GameState,catalog:Catalog,id:ItemInstanceId):GameState{
 checked(state,catalog);
 const entry=state.shopLayout?.find(p=>p.item.id===id);
 if(!entry)throw new Error('店鋪中沒有這個裝飾。');
 return checked({...state,shopLayout:state.shopLayout!.filter(p=>p.item.id!==id),inventory:[...state.inventory,entry.item]},catalog);
}
