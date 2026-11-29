import type { WorldPoint } from '../config/dimensions';
import type { Direction } from '../systems/movement';

import type { EnemyMode } from '../systems/enemyAI';

export interface SceneBridge {
  readonly playerName: string;
  readonly onEnemyMode: (mode: EnemyMode) => void;
  readonly onReady: () => void;
  readonly onInspect: (point: WorldPoint) => void;
  readonly readDirections: () => ReadonlySet<Direction>;
  readonly readGathered: () => readonly string[];
  readonly onPosition: (point: WorldPoint) => void;
  readonly onNearby: (id: string | null) => void;
}
