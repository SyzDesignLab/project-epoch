import type { Catalog } from '../model/catalog';
import type { GameState } from '../model/gameState';
import { addItems,createItemId,type ItemIdFactory } from '../inventory/operations';
import { discoveries } from './discovery';
export function claimResinPreview(state:GameState,catalog:Catalog,generate:ItemIdFactory=createItemId):GameState {
  if(discoveries(state).some(e=>e.definitionId==='item.resin'))throw new Error('已取得樹脂，測試補給不可重複領取。');
  return addItems(state,catalog,{definitionId:'item.resin',quantity:1,rarity:'common',effects:[]},generate);
}
