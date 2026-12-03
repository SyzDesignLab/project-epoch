import type {CreatureHudAnchors} from '../entities/creaturePresentation';
import type { PrimitiveMap } from '../maps/primitiveMap';
import type { WorldPoint } from '../config/dimensions';
import type { Direction } from '../systems/movement';

import type { EnemyMode } from '../systems/enemyAI';

import type { Character } from '../../core/model/character';
import type { CombatAction, CombatState } from '../systems/combat';

export interface SceneBridge {
  readonly map: PrimitiveMap;
  readonly readPaused: () => boolean;
  readonly readCharacter: () => Character;
  readonly readActions: () => ReadonlySet<CombatAction>;
  readonly onCombat: (state: CombatState) => void;
  /** Render-only position channel; must not trigger a React tree update. */
  readonly onFrame?: (state: CombatState, cameraOrigin: WorldPoint, enemyAnchors?:CreatureHudAnchors) => void;
  readonly playerName: string;
  readonly onEnemyMode: (mode: EnemyMode) => void;
  readonly onReady: () => void;
  readonly onEveScan?: (progress:number)=>void;
  readonly readSkipEveScan?: ()=>boolean;
  readonly reducedMotion?:boolean;
  readonly onTerrainProgress?: (done:number,total:number)=>void;
  readonly onInspect: (point: WorldPoint) => void;
  readonly readDirections: () => ReadonlySet<Direction>;
  readonly readGathered: () => readonly string[];
  readonly onPosition: (point: WorldPoint) => void;
  readonly onNearby: (id: string | null) => void;
}
