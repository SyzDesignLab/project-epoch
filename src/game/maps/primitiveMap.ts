import { primitiveEnemy, type EnemyDefinition } from '../../data/enemies';
import { primitiveResources, type ResourceNode } from '../../data/resourceNodes';
import { SPAWN_POINT, type WorldPoint } from '../config/dimensions';
import { primitiveObstacles, PLAYER_RADIUS, type Obstacle } from '../config/primitiveTerrain';
import { isWalkable } from '../systems/movement';

export interface PrimitiveMap {
  readonly era?: 'primitive' | 'ancient';
  readonly seed: number;
  readonly spawn: WorldPoint;
  readonly obstacles: readonly Obstacle[];
  readonly resources: readonly ResourceNode[];
  readonly enemy: EnemyDefinition;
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
    resources.push({...template,...point});
  }
  if(obstacles.length!==4)throw new Error('Map obstacle placement failed');
  return {seed,spawn:SPAWN_POINT,obstacles,resources,enemy:{...primitiveEnemy,spawn:enemySpawn,patrol}};
}
