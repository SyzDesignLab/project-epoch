import Phaser from 'phaser';
import type { SceneBridge } from './bridge/types';
import { RENDER_WIDTH, RENDER_HEIGHT } from './config/renderResolution';
import { PrimitivePreviewScene } from './scenes/PrimitivePreviewScene';

export function createGame(parent: HTMLElement, bridge: SceneBridge): Phaser.Game {
  return new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: RENDER_WIDTH,
    height: RENDER_HEIGHT,
    antialias: true,
    pixelArt: false,
    backgroundColor: '#142522',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: [new PrimitivePreviewScene(bridge)],
    banner: false,
    audio: { noAudio: true },
  });
}
