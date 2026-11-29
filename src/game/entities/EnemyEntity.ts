import Phaser from 'phaser';
import type { EnemyDefinition } from '../../data/enemies';
import type { WorldPoint } from '../config/dimensions';
import { spawnEnemy, tickEnemy, type EnemyState } from '../systems/enemyAI';

export class EnemyEntity {
  private state: EnemyState;
  private readonly body: Phaser.GameObjects.Container;
  private readonly circle: Phaser.GameObjects.Arc;
  private readonly bar: Phaser.GameObjects.Rectangle;
  private readonly caption: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene, private readonly definition: EnemyDefinition) {
    this.state = spawnEnemy(definition);
    this.circle = scene.add.circle(0, 0, definition.radius, 0xa46168).setStrokeStyle(2, 0xffafb0);
    const face = scene.add.triangle(0, 1, -7, -4, 7, -4, 0, 6, 0xf5d2d2);
    const background = scene.add.rectangle(-28, -33, 56, 6, 0x483039).setOrigin(0, 0.5);
    this.bar = scene.add.rectangle(-28, -33, 56, 6, 0xe88b92).setOrigin(0, 0.5);
    this.caption = scene.add.text(0, 24, definition.name + ' Lv.' + definition.level, { fontSize: '15px', color: '#ffd8d8', backgroundColor: '#142522' }).setOrigin(0.5, 0);
    this.body = scene.add.container(definition.spawn.x, definition.spawn.y, [this.circle, face, background, this.bar, this.caption]).setDepth(4);
  }

  update(player: WorldPoint, delta: number) {
    const next = tickEnemy(this.state, this.definition, player, delta);
    this.body.setPosition(next.position.x, next.position.y);
    if (next.mode !== this.state.mode) {
      this.circle.setFillStyle(next.mode === 'chase' ? 0xe47780 : 0xa46168);
      this.caption.setText(this.definition.name + ' Lv.' + this.definition.level + (next.mode === 'chase' ? ' !' : ''));
    }
    this.bar.setScale(next.health.current / next.health.max, 1);
    this.body.setVisible(next.mode !== 'defeated');
    this.state = next;
    return next.mode;
  }
}
