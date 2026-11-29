import type { Character } from '../../core/model/character';
import { emptyMastery, effectiveStats, trainMastery, type Mastery } from '../../core/progression/mastery';
import { primitiveEnemy } from '../../data/enemies';
import { SPAWN_POINT, type WorldPoint } from '../config/dimensions';
import { spawnEnemy, tickEnemy, type EnemyState } from './enemyAI';
import { applyDamage, createHealth, isDefeated, type Health } from './health';
import { directionVector, movePlayer, moveWithCollision, isWalkable, type Direction } from './movement';

export const COMBAT = { attackRange: 65, enemyRange: 45, enemyInterval: 1200, windup: 400, dodgeDuration: 200, dodgeCooldown: 1500, dodgeSpeed: 425, distancePerPoint: 100 } as const;
export type CombatAction = 'attack' | 'dodge';
export interface CombatState {
  readonly position: WorldPoint;
  readonly facing: WorldPoint;
  readonly health: Health;
  readonly enemy: EnemyState;
  readonly mastery: Mastery;
  readonly runRemainder: number;
  readonly attackWait: number;
  readonly dodgeWait: number;
  readonly dodgeLeft: number;
  readonly dodgeDirection: WorldPoint;
  readonly enemyWait: number;
  readonly windupLeft: number;
  readonly event: string;
  readonly eventId: number;
}
export function startCombat(character: Character): CombatState {
  return { position: SPAWN_POINT, facing: { x: 0, y: 1 }, health: createHealth(character.stats.maxHealth, character.stats.health),
    enemy: spawnEnemy(primitiveEnemy), mastery: character.mastery ?? emptyMastery, runRemainder: 0,
    attackWait: 0, dodgeWait: 0, dodgeLeft: 0, dodgeDirection: { x: 0, y: 1 }, enemyWait: 0, windupLeft: 0, event: '', eventId: 0 };
}
const distance = (a: WorldPoint, b: WorldPoint) => Math.hypot(a.x-b.x,a.y-b.y);
export function canHit(a: WorldPoint, b: WorldPoint, range: number): boolean {
  const d = distance(a,b);
  if (d > range) return false;
  const steps = Math.max(1, Math.ceil(d / 4));
  for (let i=0;i<=steps;i++) if (!isWalkable({ x: a.x+(b.x-a.x)*i/steps, y:a.y+(b.y-a.y)*i/steps })) return false;
  return true;
}
export function damageAmount(attack: number, defense: number) { return Math.max(1, attack-defense); }
export function stepCombat(previous: CombatState, character: Character, directions: ReadonlySet<Direction>, actions: ReadonlySet<CombatAction>, elapsed: number): CombatState {
  if (isDefeated(previous.health) || !Number.isFinite(elapsed) || elapsed <= 0) return previous;
  const dt = Math.min(100,elapsed);
  const stats = effectiveStats(character.stats.attack, previous.mastery);
  const input = directionVector(directions);
  let s = { ...previous, attackWait: Math.max(0,previous.attackWait-dt), dodgeWait: Math.max(0,previous.dodgeWait-dt), enemyWait: Math.max(0,previous.enemyWait-dt) };
  const say = (event: string) => { s = { ...s, event, eventId: s.eventId+1 }; };
  if (input.x || input.y) s.facing = input;
  if (actions.has('dodge') && s.dodgeWait === 0 && s.dodgeLeft === 0) {
    s.dodgeLeft = COMBAT.dodgeDuration; s.dodgeWait = COMBAT.dodgeCooldown; s.dodgeDirection = s.facing; say('閃避');
  }
  const dodging = s.dodgeLeft > 0;
  if (dodging) {
    const duration = Math.min(dt,s.dodgeLeft);
    s.position = moveWithCollision(s.position,s.dodgeDirection,COMBAT.dodgeSpeed*duration/1000);
    s.dodgeLeft -= duration;
  } else {
    const next = movePlayer(s.position,directions,dt,stats.speed);
    const total = s.runRemainder + distance(s.position,next);
    s.position = next; s.runRemainder = total % COMBAT.distancePerPoint;
    const points = Math.floor(total / COMBAT.distancePerPoint);
    if (points) s.mastery = trainMastery(s.mastery,'running',points);
  }
  if (!dodging && actions.has('attack') && s.attackWait === 0) {
    s.attackWait = stats.attackInterval;
    if (!isDefeated(s.enemy.health) && canHit(s.position,s.enemy.position,COMBAT.attackRange)) {
      const damage = damageAmount(stats.attack,primitiveEnemy.defense);
      s.enemy = { ...s.enemy, health: applyDamage(s.enemy.health,damage) };
      s.mastery = trainMastery(trainMastery(s.mastery,'attackSpeed',1),'attackPower',isDefeated(s.enemy.health)?4:1);
      say(isDefeated(s.enemy.health)?'擊敗幼年迅猛龍':'命中敵人 −'+damage);
    } else say('攻擊未命中');
  }
  s.enemy = tickEnemy(s.enemy,primitiveEnemy,s.position,dt);
  if (s.enemy.mode !== 'chase') s.windupLeft = 0;
  else if (s.windupLeft > 0) {
    s.windupLeft = Math.max(0,s.windupLeft-dt);
    if (s.windupLeft === 0) {
      s.enemyWait = COMBAT.enemyInterval;
      if (!dodging && canHit(s.enemy.position,s.position,COMBAT.enemyRange)) {
        const damage = damageAmount(primitiveEnemy.attack,character.stats.defense);
        s.health = applyDamage(s.health,damage);
        say(isDefeated(s.health)?'探索戰敗':'受到傷害 −'+damage);
      } else say('避開敵人攻擊');
    }
  } else if (s.enemyWait === 0 && canHit(s.enemy.position,s.position,COMBAT.enemyRange)) {
    s.windupLeft = COMBAT.windup; say('敵人準備攻擊！');
  }
  return s;
}
