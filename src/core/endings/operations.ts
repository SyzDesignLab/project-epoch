import type { GameState } from '../model/gameState';
import type { Catalog } from '../model/catalog';
import type { EndingId } from '../model/ending';
import { findEnding } from '../../data/endings';
import { endingView } from './rules';
import { validateGameState } from '../validation/gameState';

export function chooseChapterEnding(state:GameState,catalog:Catalog,id:EndingId):GameState {
  if(validateGameState(state,catalog).length)throw new Error('角色資料無效。');
  const ending=findEnding(id);
  if(!ending||!endingView(state,ending).ready)throw new Error('目前無法選擇此章節結局。');
  return {...state,chapterOneEndingId:id};
}
