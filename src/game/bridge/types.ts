import type { WorldPoint } from '../config/dimensions';
import type { Direction } from '../systems/movement';

export interface SceneBridge {
  readonly playerName: string;
  readonly onReady: () => void;
  readonly onInspect: (point: WorldPoint) => void;
  readonly readDirections: () => ReadonlySet<Direction>;
}
