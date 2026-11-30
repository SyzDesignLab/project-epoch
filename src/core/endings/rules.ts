import type { EndingDefinition } from '../model/ending';
import type { GameState } from '../model/gameState';
import { findEnding } from '../../data/endings';
import { isRecord } from '../validation/primitives';

/** Only permanent gates are used to validate a historical ending on load. */
export function validChapterEnding(id:unknown,civilization:unknown,quests:unknown):boolean {
  const ending=findEnding(id);
  if(!ending||!isRecord(civilization)||!Array.isArray(civilization.unlockedEraIds)||!civilization.unlockedEraIds.includes('ancient'))return false;
  return !ending.quest||(Array.isArray(quests)&&quests.some(q=>isRecord(q)&&q.id===ending.quest&&q.status==='claimed'));
}
export function endingView(state:GameState,ending:EndingDefinition){
  const unlocked=state.civilization.unlockedEraIds.includes('ancient');
  const questReady=!ending.quest||state.quests?.some(q=>q.id===ending.quest&&q.status==='claimed')===true;
  const selected=state.chapterOneEndingId===ending.id;
  const visible=!ending.hidden||questReady||selected;
  const ready=!state.chapterOneEndingId&&unlocked&&state.civilization.currentEra==='ancient'&&questReady;
  return {unlocked,questReady,selected,visible,ready};
}
