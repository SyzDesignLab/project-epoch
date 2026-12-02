import { primitiveEnemy, type EnemyDefinition } from '../../data/enemies';
import { primitiveResources, type ResourceNode } from '../../data/resourceNodes';
import { SPAWN_POINT, CRETACEOUS_BOUNDS, type WorldBounds, type WorldPoint } from '../config/dimensions';
import { primitiveObstacles, PLAYER_RADIUS, type Obstacle } from '../config/primitiveTerrain';
import {populationDefinitions} from '../systems/population';
import {resourceYield} from './resourceYield';
import { isWalkable } from '../systems/movement';

export interface PrimitiveMap {
  readonly era?: 'primitive' | 'ancient';
  readonly seed: number;
  readonly bounds?:WorldBounds;
  readonly spawn: WorldPoint;
  readonly obstacles: readonly Obstacle[];
  readonly resources: readonly ResourceNode[];
  readonly enemy: EnemyDefinition;
  readonly enemies?:readonly EnemyDefinition[];
}
export const fixedPrimitiveMap: PrimitiveMap = { seed: 0, spawn: SPAWN_POINT, obstacles: primitiveObstacles, resources: primitiveResources, enemy: primitiveEnemy };
const distance = (a: WorldPoint,b: WorldPoint)=>Math.hypot(a.x-b.x,a.y-b.y);
function seeded(seed:number) {
  let value=seed>>>0;
  return ()=>{ value=(Math.imul(value,1664525)+1013904223)>>>0; return value/4294967296; };
}
function shuffle<T>(values:readonly T[], random:()=>number):T[] {
  const list=[...values];
  for(let i=list.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[list[i],list[j]]=[list[j]!,list[i]!];}
  return list;
}
export function newMapSeed():number {
  return globalThis.crypto.getRandomValues(new Uint32Array(1))[0]!;
}
/** Same unsigned seed produces the same layout; no unbounded placement loops. */
export function generatePrimitiveMap(seed:number):PrimitiveMap {
  if(!Number.isInteger(seed)||seed<0||seed>0xffffffff)throw new Error('Invalid map seed');
  const random=seeded(seed);
  const enemySpawn=shuffle([{x:115,y:100},{x:745,y:100},{x:115,y:340},{x:745,y:340}],random)[0]!;
  const patrol=[{x:enemySpawn.x+80,y:enemySpawn.y},{x:enemySpawn.x+80,y:enemySpawn.y+60},{x:enemySpawn.x,y:enemySpawn.y+60},enemySpawn];
  const patrolCenter={x:enemySpawn.x+40,y:enemySpawn.y+30};
  const obstacles:Obstacle[]=[];
  const obstacleSlots=[120,300,660,840].flatMap(x=>[100,270,440].map(y=>({x,y})));
  for(const point of shuffle(obstacleSlots,random)){
    const radius=34+Math.floor(random()*17);
    if(distance(point,patrolCenter)<radius+PLAYER_RADIUS+65||distance(point,SPAWN_POINT)<radius+PLAYER_RADIUS+80)continue;
    if(obstacles.some(o=>distance(o,point)<o.radius+radius+2*PLAYER_RADIUS+24))continue;
    obstacles.push({...point,radius});
    if(obstacles.length===4)break;
  }
  const candidates=shuffle(Array.from({length:13},(_,i)=>60+i*70).flatMap(x=>Array.from({length:7},(_,i)=>60+i*70).map(y=>({x,y}))),random);
  const resources:ResourceNode[]=[];
  for(const template of primitiveResources){
    const point=candidates.find(p=>isWalkable(p,obstacles)&&distance(p,SPAWN_POINT)>=80&&distance(p,patrolCenter)>=100&&resources.every(n=>distance(p,n)>=70));
    if(!point)throw new Error('Map resource placement failed');
    resources.push({...template,...point,quantity:resourceYield(seed,resources.length,template.quantity)});
  }
  if(obstacles.length!==4)throw new Error('Map obstacle placement failed');
  return {seed,spawn:SPAWN_POINT,obstacles,resources,enemy:{...primitiveEnemy,spawn:enemySpawn,patrol}};
}

/** Large expedition generation, separate from the small legacy map used by ancient ruins and tests. */
export function generateCircularMap(seed:number):PrimitiveMap {
 if(!Number.isInteger(seed)||seed<0||seed>0xffffffff)throw new Error('Invalid map seed');
 const random=seeded(seed),bounds=CRETACEOUS_BOUNDS,spawn=bounds.circle!.center;
 const angle=random()*Math.PI*2;
 const enemySpawn={x:spawn.x+Math.cos(angle)*380,y:spawn.y+Math.sin(angle)*380};
 const patrol=[{x:enemySpawn.x+80,y:enemySpawn.y},{x:enemySpawn.x+80,y:enemySpawn.y+60},{x:enemySpawn.x,y:enemySpawn.y+60},enemySpawn];
 const slots=shuffle(Array.from({length:19},(_,i)=>180+i*180).flatMap(x=>Array.from({length:19},(_,i)=>180+i*180).map(y=>({x:x+(random()-.5)*70,y:y+(random()-.5)*70}))).filter(p=>distance(p,spawn)<bounds.circle!.radius-105),random);
 const obstacles:Obstacle[]=[];
 for(const p of slots){
  const radius=34+Math.floor(random()*17);
  if(distance(p,spawn)<160||distance(p,enemySpawn)<340||obstacles.some(o=>distance(o,p)<o.radius+radius+2*PLAYER_RADIUS+36))continue;
  obstacles.push({...p,radius});if(obstacles.length===52)break;
 }
 const nearAngle=random()*Math.PI*2;
 const near={x:spawn.x+Math.cos(nearAngle)*110,y:spawn.y+Math.sin(nearAngle)*110};
 const candidates=[near,...slots];
 const resources:ResourceNode[]=[];
 for(let i=0;i<60;i++){
  const template=primitiveResources[i%primitiveResources.length]!;
  const point=candidates.find(p=>isWalkable(p,obstacles,bounds)&&distance(p,spawn)>=80&&distance(p,enemySpawn)>=120&&resources.every(n=>distance(p,n)>=100));
  if(!point)throw new Error('Circular resource placement failed');
  resources.push({...template,...point,id:`resource.cretaceous_${i+1}`,quantity:resourceYield(seed,i,template.quantity)});
 }
 if(obstacles.length!==52)throw new Error('Circular obstacle placement failed');
 const map:PrimitiveMap={seed,bounds,spawn,obstacles,resources,enemy:{...primitiveEnemy,spawn:enemySpawn,patrol}};
 return {...map,enemies:populationDefinitions(map)};
}
