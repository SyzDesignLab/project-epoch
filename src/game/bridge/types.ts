import type { WorldPoint } from '../config/dimensions';

export interface SceneBridge {
  readonly onReady: () => void;
  readonly onInspect: (point: WorldPoint) => void;
}
