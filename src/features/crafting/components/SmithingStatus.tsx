import type {GameState} from '../../../core/model/gameState';
import {smithLevel,SMITH_TITLES,SMITH_MAX_LEVEL,SMITH_XP_PER_LEVEL} from '../../../core/crafting/smithing';
export function SmithingStatus({state}:{state:GameState}){
 const level=smithLevel(state),xp=state.smithingXp??0;
 return <div className="mastery-row"><strong>鍛造境界 · {SMITH_TITLES[level]} Lv.{level}</strong><span>{level===SMITH_MAX_LEVEL?'已達最高境界':(xp%SMITH_XP_PER_LEVEL)+' / '+SMITH_XP_PER_LEVEL+' EXP'}</span><progress aria-label="鍛造熟練度" max={100} value={level===SMITH_MAX_LEVEL?100:xp%100}/></div>;
}
