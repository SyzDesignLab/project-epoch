import type { Character } from '../../core/model/character';
import { normalizeMastery, effectiveStats, effectiveDodge, DODGE_DURATION, BASE_DODGE_COOLDOWN, BASE_DODGE_SPEED, earnPractice, type Mastery, type MasteryKey } from '../../core/progression/mastery';
import { fixedPrimitiveMap, type PrimitiveMap } from '../maps/primitiveMap';
import { primitiveObstacles, type Obstacle } from '../config/primitiveTerrain';
import { LEGACY_BOUNDS,type WorldBounds,type WorldPoint } from '../config/dimensions';
import {populationEntry,respawnDelay,respawnPopulation,nearestPopulation,type PopulationEnemy} from './population';
import { spawnEnemy, tickEnemy, enemyPreparing, type EnemyState } from './enemyAI';
import { applyDamage, createHealth, isDefeated, type Health } from './health';
import { directionVector, movePlayer, moveWithCollision, isWalkable, type Direction } from './movement';

export const COMBAT = { attackRange: 65, enemyRange: 45, enemyInterval: 1200, windup: 500, dodgeDuration: DODGE_DURATION, dodgeCooldown: BASE_DODGE_COOLDOWN, dodgeSpeed: BASE_DODGE_SPEED, distancePerPoint: 100 } as const;
export type CombatAction = 'attack' | 'dodge';
export function dodgeReady(state:Pick<CombatState,'dodgeWait'|'dodgeLeft'>):boolean{return state.dodgeWait===0&&state.dodgeLeft===0;}
export interface CombatState {
  readonly position: WorldPoint;
  readonly facing: WorldPoint;
  readonly health: Health;
  readonly enemy: EnemyState;
  readonly population?:readonly PopulationEnemy[];
  readonly killCount?:number;
  readonly mastery: Mastery;
  readonly masteryPractice: Mastery;
  readonly runRemainder: number;
  readonly attackWait: number;
  readonly pendingAttack?:boolean;
  readonly dodgeWait: number;
  readonly dodgeLeft: number;
  readonly dodgeDirection: WorldPoint;
  readonly dodgeOrigin: WorldPoint;
  readonly dodgeSpeed: number;
  readonly enemyWait: number;
  readonly windupLeft: number;
  readonly event: string;
  readonly eventId: number;
}
export function startCombat(character: Character, map: PrimitiveMap = fixedPrimitiveMap): CombatState {
  return { position: map.spawn, facing: { x: 0, y: 1 }, health: createHealth(character.stats.maxHealth, character.stats.health),
    enemy: spawnEnemy(map.enemy), ...(map.enemies?{population:map.enemies.map(e=>populationEntry(e)),killCount:0}:{}), mastery: normalizeMastery(character.mastery), masteryPractice: normalizeMastery(character.masteryPractice), runRemainder: 0,
    attackWait: 0, dodgeWait: 0, dodgeLeft: 0, dodgeDirection: { x: 0, y: 1 }, dodgeOrigin: map.spawn, dodgeSpeed: BASE_DODGE_SPEED, enemyWait: 0, windupLeft: 0, event: '', eventId: 0 };
}
const distance = (a: WorldPoint, b: WorldPoint) => Math.hypot(a.x-b.x,a.y-b.y);
export function canHit(a: WorldPoint, b: WorldPoint, range: number, obstacles: readonly Obstacle[] = primitiveObstacles,bounds:WorldBounds=LEGACY_BOUNDS): boolean {
  const d = distance(a,b);
  if (d > range) return false;
  const steps = Math.max(1, Math.ceil(d / 4));
  for (let i=0;i<=steps;i++) if (!isWalkable({ x: a.x+(b.x-a.x)*i/steps, y:a.y+(b.y-a.y)*i/steps }, obstacles,bounds)) return false;
  return true;
}
/** Distances within five world units are treated as a crowded tie, then facing wins. */
export const ATTACK_TARGET_TIE_DISTANCE=5;
export interface AttackTarget {readonly id:string;readonly position:WorldPoint;readonly hostile:boolean;readonly health:Health}
export function selectAttackTarget<T extends AttackTarget>(position:WorldPoint,facing:WorldPoint,targets:readonly T[],range:number,obstacles:readonly Obstacle[]=primitiveObstacles,bounds:WorldBounds=LEGACY_BOUNDS):T|undefined{
 const eligible=targets.filter(t=>t.hostile&&!isDefeated(t.health)&&Number.isFinite(distance(position,t.position))&&canHit(position,t.position,range,obstacles,bounds)).map(target=>({target,distance:distance(position,target.position)}));
 if(!eligible.length)return undefined;
 const closest=Math.min(...eligible.map(t=>t.distance));
 const facingLength=Math.hypot(facing.x,facing.y);
 const alignment=(t:typeof eligible[number])=>t.distance&&facingLength?((t.target.position.x-position.x)*facing.x+(t.target.position.y-position.y)*facing.y)/(t.distance*facingLength):0;
 return eligible.filter(t=>t.distance<=closest+ATTACK_TARGET_TIE_DISTANCE).sort((a,b)=>alignment(b)-alignment(a)||a.distance-b.distance||a.target.id.localeCompare(b.target.id))[0]?.target;
}
export function damageAmount(attack: number, defense: number) { return Math.max(1, attack-defense); }
export function stepCombat(previous: CombatState, character: Character, directions: ReadonlySet<Direction>, actions: ReadonlySet<CombatAction>, elapsed: number, map: PrimitiveMap = fixedPrimitiveMap): CombatState {
  if (isDefeated(previous.health) || !Number.isFinite(elapsed) || elapsed <= 0) return previous;
  const dt = Math.min(100,elapsed);
  const stats = effectiveStats(character.stats.attack, previous.mastery);
  const input = directionVector(directions);
  let s = { ...previous, attackWait: Math.max(0,previous.attackWait-dt), dodgeWait: Math.max(0,previous.dodgeWait-dt), enemyWait: Math.max(0,previous.enemyWait-dt) };
  const practice=(key:MasteryKey,units:number)=>{const earned=earnPractice(s.mastery,s.masteryPractice,key,units);s.mastery=earned.mastery;s.masteryPractice=earned.practice;};
  const say = (event: string) => { s = { ...s, event, eventId: s.eventId+1 }; };
  if (input.x || input.y) s.facing = input;
  if (actions.has('dodge') && dodgeReady(s)) {
    const dodge = effectiveDodge(s.mastery);
    s.dodgeLeft = COMBAT.dodgeDuration; s.dodgeWait = dodge.cooldown; s.dodgeDirection = s.facing;
    s.dodgeOrigin = s.position; s.dodgeSpeed = dodge.speed; say('閃避');
  }
  const dodgeTime = s.dodgeLeft;
  const dodging = dodgeTime > 0;
  if (dodging) {
    const duration = Math.min(dt,s.dodgeLeft);
    s.position = moveWithCollision(s.position,s.dodgeDirection,s.dodgeSpeed*duration/1000,map.obstacles,map.bounds);
    s.dodgeLeft -= duration;
  } else {
    const next = movePlayer(s.position,directions,dt,stats.speed,map.obstacles,map.bounds);
    const total = s.runRemainder + distance(s.position,next);
    s.position = next; s.runRemainder = total % COMBAT.distancePerPoint;
    const points = Math.floor(total / COMBAT.distancePerPoint);
    if (points) practice('running',points);
  }
  // A dodge wins the current frame. Keep at most one attack until a legal post-dodge strike.
  if(dodging&&actions.has('attack'))s.pendingAttack=true;
  const attackReady=!dodging&&s.attackWait===0&&(actions.has('attack')||s.pendingAttack===true);
  if(attackReady)s.pendingAttack=false;
  if(s.population){
    const enemies=[...s.population];
    if(attackReady){
      s.attackWait=stats.attackInterval;
      const target=selectAttackTarget(s.position,s.facing,enemies.map((e,index)=>({id:e.definition.id,index,position:e.state.position,health:e.state.health,hostile:e.state.mode!=='defeated'})),COMBAT.attackRange,map.obstacles,map.bounds);
      if(target){
        const e=enemies[target.index]!,dx=target.position.x-s.position.x,dy=target.position.y-s.position.y,len=Math.hypot(dx,dy);
        if(len>0)s.facing={x:dx/len,y:dy/len};
        const damage=damageAmount(stats.attack,e.definition.defense),health=applyDamage(e.state.health,damage),dead=isDefeated(health);
        enemies[target.index]={...e,state:{...e.state,health,mode:dead?'defeated':e.state.mode},windup:dead?0:e.windup,respawn:dead?respawnDelay(map.seed,e.definition.id,e.generation):0};
        practice('attackSpeed',1);practice('attackPower',dead?4:1);
        if(dead)s.killCount=(s.killCount??0)+1;
        say(dead?'擊敗'+e.definition.name:'命中敵人 −'+damage);
      }else say('攻擊未命中');
    }
    for(let i=0;i<enemies.length;i++){
      const e=enemies[i]!;
      if(isDefeated(e.state.health)){
        enemies[i]=respawnPopulation(e,map,s.position,enemies.filter((other,j)=>j!==i&&other.state.health.current>0).map(other=>other.definition.spawn),dt);
        continue;
      }
      const state=tickEnemy(e.state,e.definition,s.position,dt,map.obstacles,map.bounds);
      let wait=Math.max(0,e.wait-dt),windup=e.windup;
      if(state.mode!=='chase'||enemyPreparing(state)||enemyPreparing(e.state))windup=0;
      else if(windup>0){
        windup=Math.max(0,windup-dt);
        if(windup===0){
          wait=COMBAT.enemyInterval;
          const protectedAtImpact=dodging&&e.windup<=dodgeTime;
          const hit=canHit(state.position,s.position,COMBAT.enemyRange,map.obstacles,map.bounds);
          if(protectedAtImpact&&(hit||canHit(state.position,s.dodgeOrigin,COMBAT.enemyRange,map.obstacles,map.bounds))){
            practice('dodge',1);say('成功閃避 · 閃避練習進度 +1');
          }else if(hit&&!protectedAtImpact&&!isDefeated(s.health)){
            const damage=damageAmount(e.definition.attack,character.stats.defense);
            s.health=applyDamage(s.health,damage);say(isDefeated(s.health)?'探索戰敗':'受到傷害 −'+damage);
          }
        }
      }else if(wait===0&&canHit(state.position,s.position,COMBAT.enemyRange,map.obstacles,map.bounds)){windup=COMBAT.windup;say('敵人準備攻擊！');}
      enemies[i]={...e,state,wait,windup};
    }
    s.population=enemies;
    const nearest=nearestPopulation(s.position,enemies)??enemies[0]!;
    s.enemy=nearest.state;s.enemyWait=nearest.wait;s.windupLeft=nearest.windup;
    return s;
  }
  if (attackReady) {
    s.attackWait = stats.attackInterval;
    const target=selectAttackTarget(s.position,s.facing,[{...s.enemy,id:map.enemy.id,hostile:s.enemy.mode!=='defeated'}],COMBAT.attackRange,map.obstacles,map.bounds);
    if (target) {
      const dx=target.position.x-s.position.x,dy=target.position.y-s.position.y,length=Math.hypot(dx,dy);
      if(length>0)s.facing={x:dx/length,y:dy/length};
      const damage = damageAmount(stats.attack,map.enemy.defense);
      s.enemy = { ...s.enemy, health: applyDamage(s.enemy.health,damage) };
      practice('attackSpeed',1);practice('attackPower',isDefeated(s.enemy.health)?4:1);
      say(isDefeated(s.enemy.health)?'擊敗'+map.enemy.name:'命中敵人 −'+damage);
    } else say('攻擊未命中');
  }
  s.enemy = tickEnemy(s.enemy,map.enemy,s.position,dt,map.obstacles,map.bounds);
  if (s.enemy.mode !== 'chase'||enemyPreparing(s.enemy)||enemyPreparing(previous.enemy)) s.windupLeft = 0;
  else if (s.windupLeft > 0) {
    s.windupLeft = Math.max(0,s.windupLeft-dt);
    if (s.windupLeft === 0) {
      s.enemyWait = COMBAT.enemyInterval;
      const protectedAtImpact = dodging && previous.windupLeft <= dodgeTime;
      const wouldHit = canHit(s.enemy.position,s.position,COMBAT.enemyRange,map.obstacles,map.bounds);
      const dodgedFromRange = protectedAtImpact && canHit(s.enemy.position,s.dodgeOrigin,COMBAT.enemyRange,map.obstacles,map.bounds);
      if (protectedAtImpact && (wouldHit || dodgedFromRange)) {
        practice('dodge',1);
        say('成功閃避 · 閃避練習進度 +1');
      } else if (wouldHit && !protectedAtImpact) {
        const damage = damageAmount(map.enemy.attack,character.stats.defense);
        s.health = applyDamage(s.health,damage);
        say(isDefeated(s.health)?'探索戰敗':'受到傷害 −'+damage);
      } else say('避開敵人攻擊');
    }
  } else if (s.enemyWait === 0 && canHit(s.enemy.position,s.position,COMBAT.enemyRange,map.obstacles,map.bounds)) {
    s.windupLeft = COMBAT.windup; say('敵人準備攻擊！');
  }
  return s;
}
