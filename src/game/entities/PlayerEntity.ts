import Phaser from 'phaser';
import { TEXT_RESOLUTION } from '../config/renderResolution';
import { SPAWN_POINT, type WorldPoint } from '../config/dimensions';
import { PLAYER_RADIUS } from '../config/primitiveTerrain';
import {worldFootDepth} from '../systems/worldDepth';
import type { CombatState } from '../systems/combat';

export class PlayerEntity {
  private readonly body: Phaser.GameObjects.Container;
  private readonly facing: Phaser.GameObjects.Triangle;
  private readonly label: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene, name: string) {
    const circle = scene.add.circle(0, 0, PLAYER_RADIUS, 0x8de9df).setStrokeStyle(3, 0xf5efff);
    this.facing = scene.add.triangle(0, 0, 0, -12, -6, 4, 6, 4, 0x142522);
    this.body = scene.add.container(SPAWN_POINT.x, SPAWN_POINT.y, [circle, this.facing]);
    this.body.setDepth(worldFootDepth(SPAWN_POINT.y+PLAYER_RADIUS));
    this.label = scene.add.text(SPAWN_POINT.x, SPAWN_POINT.y + 27, name, {
      resolution: TEXT_RESOLUTION, fontSize: '16px', color: '#f5efff', backgroundColor: '#142522', padding: { x: 4, y: 2 },
    }).setOrigin(0.5, 0).setDepth(7.5);
  }

  get position() { return { x: this.body.x, y: this.body.y }; }

  render(state: CombatState) {
    const next: WorldPoint = state.position;
    this.facing.setRotation(Math.atan2(state.facing.y,state.facing.x)+Math.PI/2);
    this.body.setPosition(next.x,next.y).setDepth(worldFootDepth(next.y+PLAYER_RADIUS)).setAlpha(state.health.current===0?0.35:state.dodgeLeft>0?0.55:1);
    this.label.setPosition(next.x,next.y>485?next.y-43:next.y+27);
  }
}
