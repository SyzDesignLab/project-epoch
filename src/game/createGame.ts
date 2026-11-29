import Phaser from 'phaser';
import type { SceneBridge } from './bridge/types';
import { WORLD_WIDTH, WORLD_HEIGHT } from './config/dimensions';
import { PrimitivePreviewScene } from './scenes/PrimitivePreviewScene';

export function createGame(parent: HTMLElement, bridge: SceneBridge): Phaser.Game {
  return new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    backgroundColor: '#142522',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: [new PrimitivePreviewScene(bridge)],
    banner: false,
    audio: { noAudio: true },
  });
}
