import {safeCardPosition,type ScreenRect} from '../../../game/systems/hudSafePlacement';
import {VIEW_WIDTH} from '../../../game/config/renderResolution';
import type {CombatState} from '../../../game/systems/combat';
import type {WorldPoint} from '../../../game/config/dimensions';
/** Use rendered HUD bounds, including touch controls and dynamic quest height. */
const protectedHud='.hud-player-heading,.hud-era,.hud-stat,.hud-settings,.hud-radar,.hud-quests,.hud-drawer,.hud-quickbar-summary,.hud-backpack,.hud-backpack-count,.hud-withdraw,.hud-attack,.hud-dodge,.hud-interact,.hud-joystick';
export function placeWorldCards(root:HTMLElement,state:CombatState,origin:WorldPoint,enemyAnchor:WorldPoint){
 const layer=root.querySelector<HTMLElement>('.world-viewport-overlays');
 if(!layer)return;
 const cards=layer.querySelectorAll<HTMLElement>('.eden-world-card');
 if(!cards.length)return;
 const bounds=layer.getBoundingClientRect(),scale=bounds.width/VIEW_WIDTH;
 if(scale<=0)return;
 const view={x:0,y:0,width:bounds.width,height:bounds.height};
 const blocked:ScreenRect[]=[];
 for(const el of root.querySelectorAll<HTMLElement>(protectedHud)){
  if(!el.getClientRects().length)continue;
  const b=el.getBoundingClientRect();if(b.width>0&&b.height>0)blocked.push({x:b.left-bounds.left,y:b.top-bounds.top,width:b.width,height:b.height});
 }
 const project=(p:WorldPoint)=>({x:(p.x-origin.x)*scale,y:(p.y-origin.y)*scale});
 // Health and windup bars, including fallback art anchors, for all living
 // enemies; reserve the player silhouette and name as well.
 for(const enemy of state.population?.map(e=>e.state)??[state.enemy]){
  if(enemy.mode==='defeated'||enemy.health.current<=0)continue;
  const p=project(enemy.position);
  blocked.push({x:p.x-30*scale,y:p.y-77*scale,width:60*scale,height:49*scale});
 }
 const player=project(state.position);
 blocked.push({x:player.x-20*scale,y:player.y-20*scale,width:40*scale,height:66*scale});
 const gap=Math.max(3,4*scale);
 // Hostile priority also holds if both cards are briefly present during a commit.
 const ordered=Array.from(cards).sort((a,b)=>Number(b.classList.contains('hud-creature-world'))-Number(a.classList.contains('hud-creature-world')));
 for(const card of ordered){
  const hostile=card.classList.contains('hud-creature-world');
  if(!hostile&&ordered.some(other=>other.classList.contains('hud-creature-world'))){card.dataset.safePlacement='hidden';continue;}
  const anchor=hostile?project(enemyAnchor):project({x:Number(card.dataset.worldX),y:Number(card.dataset.worldY)});
  const size={width:card.offsetWidth,height:card.offsetHeight};
  const point=safeCardPosition(view,size,anchor,blocked,gap);
  if(!point){card.dataset.safePlacement='hidden';continue;}
  card.style.setProperty('--safe-card-x',point.x+'px');
  card.style.setProperty('--safe-card-y',point.y+'px');
  card.dataset.safePlacement='visible';
  blocked.push({...point,...size});
 }
}
