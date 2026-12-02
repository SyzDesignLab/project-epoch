import {LEGACY_BOUNDS,type WorldPoint} from '../config/dimensions';
import type {PrimitiveMap} from '../maps/primitiveMap';
import {terrainLayout,expeditionTerrainLayout,patchOutline} from '../maps/terrainLayout';
import type {CombatState} from './combat';
import {HUD_RANGE} from './hud';
export function scannerGeometry(map:PrimitiveMap){
 const bounds=map.bounds??LEGACY_BOUNDS;
 const patches=map.era==='ancient'?[]:bounds.circle?expeditionTerrainLayout(map.seed,bounds.width,bounds.height).patches:terrainLayout(map.seed).patches;
 return {bounds,contours:patches.map(p=>({kind:p.kind,d:patchOutline(p).map((v,i)=>(i?'L':'M')+v.x.toFixed(2)+' '+v.y.toFixed(2)).join(' ')+'Z'})),obstacles:map.obstacles};
}
export function scannerHostiles(map:PrimitiveMap,combat:CombatState){
 const enemies=combat.population?combat.population.filter(e=>e.state.health.current>0&&e.state.mode!=='defeated').map(e=>({id:e.definition.id,position:e.state.position})):combat.enemy.mode==='defeated'||combat.enemy.health.current<=0?[]:[{id:map.enemy.id,position:combat.enemy.position}];
 return enemies.filter(e=>Math.hypot(e.position.x-combat.position.x,e.position.y-combat.position.y)<=HUD_RANGE.minimap);
}
export function scannerHeading(facing:WorldPoint){return Math.atan2(facing.x,-facing.y)*180/Math.PI;}
