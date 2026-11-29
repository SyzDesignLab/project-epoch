import Phaser from 'phaser';
import type { SceneBridge } from '../bridge/types';
import { GRID_SIZE, WORLD_HEIGHT, WORLD_WIDTH, toWorldPoint } from '../config/dimensions';

import { primitiveObstacles } from '../config/primitiveTerrain';
import { PlayerEntity } from '../entities/PlayerEntity';

import { primitiveResources } from '../../data/resourceNodes';
import { nearestResource } from '../systems/gathering';
import { startCombat, stepCombat, type CombatState } from '../systems/combat';
import { EnemyEntity } from '../entities/EnemyEntity';
import { primitiveEnemy } from '../../data/enemies';
import type { EnemyMode } from '../systems/enemyAI';
import { ResourceEntity } from '../entities/ResourceEntity';

/** Scene emits position and proximity only; React owns the persistent grant. */
export class PrimitivePreviewScene extends Phaser.Scene {
  private combat?: CombatState;
  private player?: PlayerEntity;
  private enemy?: EnemyEntity;
  private enemyMode: EnemyMode = 'patrol';
  private resources: ResourceEntity[] = [];
  private previousNear: string | null = null;
  private previousGathered?: readonly string[];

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
    for (const { x, y, radius } of primitiveObstacles) {
      terrain.fillCircle(x, y, radius);
      terrain.lineStyle(2, 0x5b8670, 1);
      terrain.strokeCircle(x, y, radius);
    }
    this.resources = primitiveResources.map((node) => new ResourceEntity(this, node));
    this.previousGathered = undefined;
    this.previousNear = null;
    this.player = new PlayerEntity(this, this.bridge.playerName);
    this.enemy = new EnemyEntity(this, primitiveEnemy);
    this.combat = startCombat(this.bridge.readCharacter());
    this.bridge.onCombat(this.combat);
    this.enemyMode = 'patrol';
    this.bridge.onEnemyMode('patrol');
    this.add.text(24, 24, 'ERA 01 / PRIMITIVE PREVIEW', { fontSize: '18px', color: '#8de9df' });
    const marker = this.add.circle(0, 0, 12).setStrokeStyle(2, 0xf2a4d8).setVisible(false);
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      const point = toWorldPoint(pointer.worldX, pointer.worldY);
      marker.setPosition(point.x, point.y).setVisible(true);
      this.bridge.onInspect(point);
    });
    this.bridge.onReady();
  }

  update(_time: number, delta: number) {
    if (!this.player || !this.combat || this.bridge.readPaused()) return;
    const before = this.combat;
    this.combat = stepCombat(before, this.bridge.readCharacter(), this.bridge.readDirections(), this.bridge.readActions(), delta);
    this.player.render(this.combat);
    const position = this.combat.position;
    this.bridge.onPosition(position);
    const mode = this.enemy?.render(this.combat.enemy, this.combat.windupLeft);
    if (before.eventId !== this.combat.eventId || before.mastery !== this.combat.mastery || before.health !== this.combat.health || before.enemy.health !== this.combat.enemy.health) this.bridge.onCombat(this.combat);
    if (mode && mode !== this.enemyMode) { this.enemyMode = mode; this.bridge.onEnemyMode(mode); }
    const gathered = this.bridge.readGathered();
    const near = nearestResource(position, gathered)?.id ?? null;
    if (near !== this.previousNear || gathered !== this.previousGathered) {
      this.resources.forEach((resource) => resource.refresh(gathered.includes(resource.node.id), resource.node.id === near));
      if (near !== this.previousNear) this.bridge.onNearby(near);
      this.previousNear = near;
      this.previousGathered = gathered;
    }
  }
}
