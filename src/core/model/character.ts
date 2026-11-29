import type { PlayerId } from './ids';

export interface CharacterStats {
  readonly maxHealth: number;
  readonly health: number;
  readonly attack: number;
  readonly defense: number;
}

export interface Character {
  readonly id: PlayerId;
  readonly name: string;
  readonly level: number;
  readonly experience: number;
  readonly stats: CharacterStats;
}
