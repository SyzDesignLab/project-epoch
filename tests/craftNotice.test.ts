import {describe,it,expect} from 'vitest';
import {createInitialGameState} from '../src/core/model/gameState';
import {gameCatalog} from '../src/data/catalog';
import {basicCraftNotice,advancedCraftNotice,craftNoticeLabel} from '../src/features/crafting/logic/craftNotice';
const s=createInitialGameState('player.test','旅人');
describe('craft success notice',()=>{
 it('labels all workmanship grades and falls back to rarity',()=>{
  expect(craftNoticeLabel('石刀','common','rough')).toBe('石刀．殘工');
  expect(craftNoticeLabel('石刀','rare','imperfect')).toBe('石刀．粗製');
  expect(craftNoticeLabel('石刀','common','flawless')).toBe('石刀．無瑕');
  expect(craftNoticeLabel('石刀','common','masterwork')).toBe('石刀．匠心');
  expect(craftNoticeLabel('烤恐龍肉','rare')).toBe('烤恐龍肉．稀有');
 });
 it('uses starting grade for batch even if XP would cross threshold',()=>{
  expect(basicCraftNotice({...s,smithingXp:95},gameCatalog,'recipe.stone_blade',2)).toMatchObject({label:'石刀．無瑕',quantity:2,itemId:'item.stone_blade',options:{grade:'flawless',rarity:'common',kind:'craft'}});
 });
 it('uses actual advanced result name, grade and rarity; failure has no success notice',()=>{
  expect(advancedCraftNotice({state:s,outcome:'rare',quantity:1,customName:'旅人的石斧',effects:[],workmanship:{grade:'rough',defect:'attack'}},gameCatalog,'recipe.stone_axe')).toMatchObject({label:'旅人的石斧．殘工',quantity:1,options:{grade:'rough',rarity:'rare'}});
  expect(advancedCraftNotice({state:s,outcome:'failure',quantity:0,effects:[]},gameCatalog,'recipe.stone_axe')).toBeUndefined();
 });
});
