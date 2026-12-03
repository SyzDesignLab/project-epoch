import type { WorldPoint } from '../game/config/dimensions';

export interface EnemyDefinition {
  readonly id: string;
  readonly species?: 'raptor' | 'guardian';
  readonly name: string;
  readonly level: number;
  readonly maxHealth: number;
  readonly attack: number;
  readonly defense: number;
  readonly radius: number;
  readonly patrolSpeed: number;
  readonly chaseSpeed: number;
  readonly detectRange: number;
  readonly loseRange: number;
  readonly leashRange: number;
  readonly stopRange: number;
  readonly spawn: WorldPoint;
  readonly patrol: readonly WorldPoint[];
}

export const primitiveEnemy: EnemyDefinition = {
  id: 'enemy.primitive_raptor',
  species: 'raptor',
  name: '幼年迅猛龍',
  level: 1, maxHealth: 30, attack: 4, defense: 1,
  radius: 17, patrolSpeed: 35, chaseSpeed: 135,
  detectRange: 140, loseRange: 210, leashRange: 240, stopRange: 38,
  spawn: { x: 575, y: 80 },
  patrol: [{ x: 675, y: 80 }, { x: 675, y: 150 }, { x: 575, y: 150 }, { x: 575, y: 80 }],
};
