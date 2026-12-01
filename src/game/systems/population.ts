import type {EnemyDefinition} from '../../data/enemies';
import type {WorldPoint} from '../config/dimensions';
import type {PrimitiveMap} from '../maps/primitiveMap';
import {isWalkable} from './movement';
import {spawnEnemy,type EnemyState} from './enemyAI';
export const POPULATION={minimum:12,maximum:16,spacing:440,spawnSafe:300,respawnMin:120000,respawnMax:180000,retry:5000,playerClearance:480} as const;
export interface PopulationEnemy {readonly definition:EnemyDefinition;readonly state:EnemyState;readonly wait:number;readonly windup:number;readonly respawn:number;readonly generation:number}
const dist=(a:WorldPoint,b:WorldPoint)=>Math.hypot(a.x-b.x,a.y-b.y);
function rng(seed:number){let n=seed>>>0;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
export function spawnCandidate(map:PrimitiveMap,seed:number,occupied:readonly WorldPoint[],player?:WorldPoint):WorldPoint|undefined{
 const random=rng(seed),circle=map.bounds?.circle;if(!circle)return undefined;
 for(let i=0;i<700;i++){
  const angle=random()*Math.PI*2,r=Math.sqrt(random())*(circle.radius-160);
  const p={x:circle.center.x+Math.cos(angle)*r,y:circle.center.y+Math.sin(angle)*r};
  if(dist(p,map.spawn)<POPULATION.spawnSafe||occupied.some(o=>dist(o,p)<POPULATION.spacing)||(player&&dist(player,p)<POPULATION.playerClearance))continue;
  if(map.obstacles.some(o=>dist(o,p)<o.radius+125))continue;
  if([p,...patrolAt(p)].every(q=>isWalkable(q,map.obstacles,map.bounds)))return p;
 }
 return undefined;
}
function patrolAt(p:WorldPoint):WorldPoint[]{return [{x:p.x+50,y:p.y},{x:p.x+50,y:p.y+45},{x:p.x,y:p.y+45},p];}
export function populationDefinitions(map:PrimitiveMap):EnemyDefinition[]{
 const result=[map.enemy],random=rng(map.seed^0x13579bdf);
 random();random();
 const count=POPULATION.minimum+Math.floor(random()*(POPULATION.maximum-POPULATION.minimum+1));
 for(let i=1;i<count;i++){
  const p=spawnCandidate(map,Math.floor(random()*2**32),result.map(e=>e.spawn));
  if(p)result.push({...map.enemy,id:'enemy.raptor_'+i,spawn:p,patrol:patrolAt(p)});
 }
 return result;
}
export function populationEntry(definition:EnemyDefinition,generation=0):PopulationEnemy{return {definition,state:spawnEnemy(definition),wait:0,windup:0,respawn:0,generation};}
export function respawnDelay(seed:number,id:string,generation:number){const random=rng(seed^Math.imul(generation+1,2654435761)^[...id].reduce((n,c)=>Math.imul(n,31)+c.charCodeAt(0),0));return POPULATION.respawnMin+Math.floor(random()*(POPULATION.respawnMax-POPULATION.respawnMin+1));}
export function respawnPopulation(entry:PopulationEnemy,map:PrimitiveMap,player:WorldPoint,occupied:readonly WorldPoint[],dt:number):PopulationEnemy{
 if(entry.state.health.current>0)return entry;
 const remaining=Math.max(0,entry.respawn-dt);
 if(remaining>0)return {...entry,respawn:remaining};
 const idHash=[...entry.definition.id].reduce((n,c)=>Math.imul(n,31)+c.charCodeAt(0),0);
 const p=spawnCandidate(map,map.seed^idHash^Math.imul(entry.generation+1,7919)^Math.imul(Math.floor(player.x+player.y),13),occupied,player);
 if(!p)return {...entry,respawn:POPULATION.retry};
 return populationEntry({...entry.definition,spawn:p,patrol:patrolAt(p)},entry.generation+1);
}
export function nearestPopulation(player:WorldPoint,entries:readonly PopulationEnemy[]):PopulationEnemy|undefined{
 return entries.filter(e=>e.state.health.current>0).reduce<PopulationEnemy|undefined>((best,e)=>!best||dist(player,e.state.position)<dist(player,best.state.position)?e:best,undefined);
}
