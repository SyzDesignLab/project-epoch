import Phaser from 'phaser';
import { SPAWN_POINT } from '../config/dimensions';
import { PLAYER_RADIUS } from '../config/primitiveTerrain';
import { directionVector, movePlayer, type Direction } from '../systems/movement';

export class PlayerEntity {
  private readonly body: Phaser.GameObjects.Container;
  private readonly facing: Phaser.GameObjects.Triangle;
  private readonly label: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene, name: string) {
    const circle = scene.add.circle(0, 0, PLAYER_RADIUS, 0x8de9df).setStrokeStyle(3, 0xf5efff);
    this.facing = scene.add.triangle(0, 0, 0, -12, -6, 4, 6, 4, 0x142522);
    this.body = scene.add.container(SPAWN_POINT.x, SPAWN_POINT.y, [circle, this.facing]);
    this.body.setDepth(5);
    this.label = scene.add.text(SPAWN_POINT.x, SPAWN_POINT.y + 27, name, {
      fontSize: '16px', color: '#f5efff', backgroundColor: '#142522', padding: { x: 4, y: 2 },
    }).setOrigin(0.5, 0).setDepth(5);
  }

  get position() { return { x: this.body.x, y: this.body.y }; }

  update(directions: ReadonlySet<Direction>, delta: number) {
    const vector = directionVector(directions);
    const next = movePlayer({ x: this.body.x, y: this.body.y }, directions, delta);
    if (vector.x || vector.y) this.facing.setRotation(Math.atan2(vector.y, vector.x) + Math.PI / 2);
    this.body.setPosition(next.x, next.y);
    this.label.setPosition(next.x, next.y > 485 ? next.y - 43 : next.y + 27);
  }
}
