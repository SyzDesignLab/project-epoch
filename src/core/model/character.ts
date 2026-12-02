import type {BackpackTier} from './backpack';
import type { Mastery } from '../progression/mastery';
import type { PlayerId } from './ids';

export interface CharacterStats {
  readonly maxHealth: number;
  readonly health: number;
  readonly attack: number;
  readonly defense: number;
}

export interface CharacterAppearance {
  readonly outfitId: `outfit.${string}`;
}

export interface Character {
  readonly id: PlayerId;
  readonly name: string;
  readonly level: number;
  readonly experience: number;
  readonly stats: CharacterStats;
  readonly backpackTier?:BackpackTier;
  readonly mastery?: Mastery;
  readonly masteryPractice?: Mastery;
  readonly appearance?: CharacterAppearance;
}
