import Phaser from 'phaser';
import type { SceneBridge } from '../bridge/types';
import { GRID_SIZE, SPAWN_POINT, WORLD_HEIGHT, WORLD_WIDTH, toWorldPoint } from '../config/dimensions';

/** Placeholder scene: no movement, collisions, rewards or save mutations. */
export class PrimitivePreviewScene extends Phaser.Scene {
  constructor(private readonly bridge: SceneBridge) {
    super('primitive-preview');
  }

  create() {
    const grid = this.add.graphics();
    grid.fillStyle(0x142522, 1);
    grid.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    grid.lineStyle(1, 0x35564b, 0.55);
    for (let x = 0; x <= WORLD_WIDTH; x += GRID_SIZE) {
      grid.lineBetween(x, 0, x, WORLD_HEIGHT);
    }
    for (let y = 0; y <= WORLD_HEIGHT; y += GRID_SIZE) {
      grid.lineBetween(0, y, WORLD_WIDTH, y);
    }
    grid.lineStyle(3, 0x8de9df, 0.55);
    grid.strokeRect(8, 8, WORLD_WIDTH - 16, WORLD_HEIGHT - 16);
    const terrain = this.add.graphics();
    terrain.fillStyle(0x294238, 1);
    for (const [x, y, radius] of [[125, 110, 44], [780, 125, 50], [200, 405, 38], [825, 420, 48]] as const) {
      terrain.fillCircle(x, y, radius);
      terrain.lineStyle(2, 0x5b8670, 1);
      terrain.strokeCircle(x, y, radius);
    }
    this.add.circle(SPAWN_POINT.x, SPAWN_POINT.y, 17, 0x8de9df).setStrokeStyle(3, 0xf5efff);
    this.add.text(SPAWN_POINT.x, SPAWN_POINT.y + 32, 'PLAYER / SPAWN', { fontSize: '16px', color: '#d9f7ef' }).setOrigin(0.5);
    this.add.text(24, 24, 'ERA 01 / PRIMITIVE PREVIEW', { fontSize: '18px', color: '#8de9df' });
    const marker = this.add.circle(0, 0, 12).setStrokeStyle(2, 0xf2a4d8).setVisible(false);
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      const point = toWorldPoint(pointer.worldX, pointer.worldY);
      marker.setPosition(point.x, point.y).setVisible(true);
      this.bridge.onInspect(point);
    });
    this.bridge.onReady();
  }
}
