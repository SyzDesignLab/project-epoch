import { describe,it,expect } from 'vitest';
import { createInitialGameState } from '../src/core/model/gameState';
import type { GameState } from '../src/core/model/gameState';
import { canTravelTo,travelToEra } from '../src/core/civilization/operations';
import { gameCatalog } from '../src/data/catalog';
import { encodeSave,decodeSave } from '../src/core/save/codec';
import { generateEraMap,mapEra } from '../src/game/maps/eraMap';
import { generateCircularMap } from '../src/game/maps/primitiveMap';
import { isWalkable } from '../src/game/systems/movement';
import { startExpedition,collectNode,recordVictory,expeditionLoot,settleExpedition } from '../src/game/systems/expedition';
import { emptyMastery } from '../src/core/progression/mastery';
const base=createInitialGameState('player.test','旅人');
const unlocked:GameState={...base,currency:12,smithingXp:100,knownRecipeIds:['recipe.stone_blade'],civilization:{currentEra:'primitive',unlockedEraIds:['primitive','ancient']}};
const now='2026-01-01T00:00:00.000Z';
describe('era travel',()=>{
  it('rejects locked, current, and unsupported future eras even if unlocked',()=>{
    expect(()=>travelToEra(base,gameCatalog,'ancient')).toThrow();
    expect(()=>travelToEra(base,gameCatalog,'primitive')).toThrow();
    const legacy:GameState={...unlocked,civilization:{currentEra:'ancient',unlockedEraIds:['primitive','ancient','steam']}};
    expect(canTravelTo(legacy,'steam')).toBe(false);
    expect(()=>travelToEra(legacy,gameCatalog,'steam')).toThrow();
    expect(canTravelTo(legacy,'primitive')).toBe(true);
  });
  it('preserves all other progress, allows return and persists current era',()=>{
    const ancient=travelToEra(unlocked,gameCatalog,'ancient');
    expect(ancient).toEqual({...unlocked,civilization:{...unlocked.civilization,currentEra:'ancient'}});
    expect(ancient.inventory).toBe(unlocked.inventory);
    expect(decodeSave(encodeSave(ancient,gameCatalog,now),gameCatalog)).toMatchObject({ok:true,envelope:{state:ancient}});
    expect(travelToEra(ancient,gameCatalog,'primitive')).toEqual(unlocked);
  });
  it('routes Cretaceous to the circular map and validates ancient seeds',()=>{
    expect(generateEraMap('primitive',42)).toEqual(generateCircularMap(42));
    expect(generateEraMap('ancient',42)).toEqual(generateEraMap('ancient',42));
    expect(generateEraMap('ancient',42)).not.toEqual(generateEraMap('ancient',43));
    expect(()=>generateEraMap('ancient',-1)).toThrow();
    expect(()=>generateEraMap('ancient',2**32)).toThrow();
  });
  it('generates nine unique accessible resource nodes and an ancient enemy across seeds',()=>{
    for(let seed=0;seed<256;seed++){
      const map=generateEraMap('ancient',seed);
      expect(mapEra(map)).toBe('ancient');
      expect(map.enemy.id).toBe('enemy.ancient_guardian');
      expect(map.resources).toHaveLength(9);
      expect(map.resources.some(n=>n.itemId==='item.fern_shoot')).toBe(false);
      expect(map.resources.find(n=>n.itemId==='item.berries')?.label).toBe('遠骨漿果');
      expect(new Set(map.resources.map(n=>n.id)).size).toBe(9);
      for(const p of [map.spawn,map.enemy.spawn,...map.enemy.patrol,...map.resources])expect(isWalkable(p,map.obstacles)).toBe(true);
      for(const [i,n] of map.resources.entries()){
        expect(gameCatalog.items.has(n.itemId)).toBe(true);
        expect(Number.isInteger(n.quantity)&&n.quantity>=1&&n.quantity<=[5,4,5,4,3,2,3,3,2][i]!).toBe(true);
      }
    }
  });
  it('uses the correct loot, preserves settlement rules and rejects cross-era settlement',()=>{
    const ancient=travelToEra(unlocked,gameCatalog,'ancient');
    const map=generateEraMap('ancient',42);
    const run=recordVictory(startExpedition(base.character.id,map));
    expect(expeditionLoot(run)).toEqual([{id:'item.stone',quantity:4},{id:'item.flint',quantity:2}]);
    let n=0;const ids=():`instance.${string}`=>`instance.era_${++n}`;
    expect(()=>settleExpedition(unlocked,gameCatalog,run,'withdrawn',emptyMastery,ids)).toThrow();
    expect(()=>settleExpedition(ancient,gameCatalog,startExpedition(base.character.id),'withdrawn',emptyMastery,ids)).toThrow();
    const node=map.resources[0]!;
    const gathered=collectNode(run,node.id,node);
    const result=settleExpedition(ancient,gameCatalog,gathered,'withdrawn',emptyMastery,ids);
    expect(result.inventory.reduce((sum,i)=>sum+i.quantity,0)).toBe(6+node.quantity);
    expect(result.civilization.currentEra).toBe('ancient');
    const defeated=settleExpedition(ancient,gameCatalog,run,'defeated',emptyMastery,ids);
    expect(defeated.inventory.reduce((sum,i)=>sum+i.quantity,0)).toBe(3);
  });
});

it('renames the displayed era without changing existing era identity',()=>{expect(gameCatalog.eras.get('primitive')?.name).toBe('白堊紀');expect(base.civilization.currentEra).toBe('primitive');});
