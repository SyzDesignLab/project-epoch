import Phaser from 'phaser';
import { mapEra } from '../maps/eraMap';
import { cameraTarget,followCamera } from '../systems/camera';
import { CAMERA_ZOOM,VIEW_WIDTH,VIEW_HEIGHT } from '../config/renderResolution';
import type { SceneBridge } from '../bridge/types';
import { GRID_SIZE, WORLD_HEIGHT, WORLD_WIDTH, LEGACY_BOUNDS, toWorldPoint, type WorldPoint } from '../config/dimensions';

import {EveCompanion} from '../entities/EveCompanion';
import {EVE_SCAN_DURATION,EVE_REDUCED_SCAN_DURATION,eveScanProgress} from '../systems/eve';
import { PlayerEntity } from '../entities/PlayerEntity';

import { enemyOverlayVisible } from '../systems/hud';
import { nearestResource } from '../systems/gathering';
import { startCombat, stepCombat, dodgeReady, type CombatState } from '../systems/combat';
import {bakeRaptorGait} from '../entities/raptorGait';
import {creatureHudAnchors} from '../entities/creaturePresentation';
import {preloadRaptorAlert,prepareRaptorAlert,hasRaptorAlert} from '../entities/raptorAlertAtlas';
import {enemyPreparing,enemyPhase} from '../systems/enemyAI';
import {preloadRaptorCombat,prepareRaptorCombat,hasRaptorCombat} from '../entities/raptorCombatAtlas';
import {preloadRaptorArt,hasRaptorArt} from '../entities/raptorAtlas';
import { EnemyEntity } from '../entities/EnemyEntity';
import type { EnemyMode } from '../systems/enemyAI';
import { assetVariant, rockSprites } from '../../data/assets';
import { preloadSceneArt, sceneImage } from '../entities/SceneArt';
import { ResourceEntity } from '../entities/ResourceEntity';
import {worldFootDepth} from '../systems/worldDepth';
import {occlusionAlpha} from '../systems/occlusion';
import {createCircularTerrain} from '../entities/CircularTerrain';
import {VegetationLayer} from '../entities/VegetationLayer';
import { renderCretaceousTerrain } from '../entities/CretaceousTerrain';

/** Scene emits position and proximity only; React owns the persistent grant. */
export class PrimitivePreviewScene extends Phaser.Scene {
  private combat?: CombatState;
  private player?: PlayerEntity;
  private enemy?: EnemyEntity;
  private enemies:EnemyEntity[]=[];
  private rocks:{art:Phaser.GameObjects.Image;footY:number}[]=[];
  private vegetation?:VegetationLayer;
  private ready=false;
  private eve?:EveCompanion;
  private scanStarted=false;
  private scanElapsed=0;
  private lastScanReport=-1;
  private beginScan(){
    if(this.scanStarted)return;
    this.scanStarted=true;this.scanElapsed=0;this.lastScanReport=-1;
    this.game.canvas.dataset.eveScan='running';this.game.canvas.dataset.eveScanCount='1';
    this.bridge.onEveScan?.(0);
  }
  private enemyMode: EnemyMode = 'patrol';
  private resources: ResourceEntity[] = [];
  private lastHudUpdate=0;
  private circularTerrain?:ReturnType<typeof createCircularTerrain>;
  private cameraOrigin:WorldPoint={x:0,y:0};
  private syncCamera(){this.cameras.main.centerOn(this.cameraOrigin.x+VIEW_WIDTH/2,this.cameraOrigin.y+VIEW_HEIGHT/2);}
  private targetAnchors(){
    if(!this.combat)return undefined;
    const index=this.combat.population?.findIndex(entry=>entry.state===this.combat?.enemy)??-1;
    const entity=this.enemy??this.enemies[index<0?0:index];
    return entity?.hudAnchors()??creatureHudAnchors(this.combat.enemy.position,this.bridge.map.enemy.radius,false);
  }
  private previousNear: string | null = null;
  private previousGathered?: readonly string[];

  constructor(private readonly bridge: SceneBridge) {
    super('primitive-preview');
  }

  preload() { preloadSceneArt(this);preloadRaptorArt(this);preloadRaptorAlert(this);preloadRaptorCombat(this); }

  create() {
    this.cameraOrigin=cameraTarget(this.bridge.map.spawn,this.bridge.map.bounds?.width,this.bridge.map.bounds?.height);
    this.cameras.main.setZoom(CAMERA_ZOOM);
    this.syncCamera();
    const ancient=mapEra(this.bridge.map)==='ancient';
    const bounds=this.bridge.map.bounds;
    this.circularTerrain=bounds?.circle?createCircularTerrain(this,this.bridge.map.seed,bounds,this.bridge.onTerrainProgress):undefined;
    this.ready=false;
    this.circularTerrain?.update(this.cameraOrigin);
    const paintedGround=this.circularTerrain?.available??(!ancient&&renderCretaceousTerrain(this,this.bridge.map.seed));
    if(bounds?.circle)this.game.canvas.dataset.worldShape='circle';
    this.game.canvas.dataset.worldWidth=String(bounds?.width??WORLD_WIDTH);
    this.game.canvas.dataset.terrain=paintedGround?'cretaceous-natural':ancient?'ancient-grid':'fallback-grid';
    if(!paintedGround&&!this.circularTerrain) {
    const grid = this.add.graphics();
    grid.fillStyle(ancient?0x29232e:0x142522, 1);
    grid.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    grid.lineStyle(1, ancient?0x65516c:0x35564b, 0.55);
    for (let x = 0; x <= WORLD_WIDTH; x += GRID_SIZE) {
      grid.lineBetween(x, 0, x, WORLD_HEIGHT);
    }
    for (let y = 0; y <= WORLD_HEIGHT; y += GRID_SIZE) {
      grid.lineBetween(0, y, WORLD_WIDTH, y);
    }
    }
    const terrain = this.add.graphics();
    terrain.fillStyle(ancient?0x66535a:0x294238, 1);
    for (const [index, { x, y, radius }] of this.bridge.map.obstacles.entries()) {
      const art=ancient?undefined:sceneImage(this,assetVariant(rockSprites,this.bridge.map.seed,'rock.'+index),x,y+radius*0.75,radius*2,radius*2);
      if (art) { art.setDepth(worldFootDepth(y+radius*.75));this.rocks.push({art,footY:y+radius*.75}); continue; }
      terrain.fillCircle(x, y, radius);
      terrain.lineStyle(2, ancient?0xc5a28b:0x5b8670, 1);
      terrain.strokeCircle(x, y, radius);
    }
    this.vegetation=new VegetationLayer(this,this.bridge.map);
    this.vegetation.update(this.bridge.map.spawn,this.bridge.map.spawn,this.cameraOrigin,16);
    this.resources = this.bridge.map.resources.map((node) => new ResourceEntity(this, node,this.bridge.map.seed));
    this.lastHudUpdate=0;
    this.previousGathered = undefined;
    this.previousNear = null;
    this.player = new PlayerEntity(this, this.bridge.playerName);
    prepareRaptorAlert(this);
    prepareRaptorCombat(this);
    const gait=bakeRaptorGait(this);
    this.game.canvas.dataset.raptorWalkArt=gait?'full-body-32':'original';
    if(this.bridge.map.enemies)this.enemies=this.bridge.map.enemies.map(e=>new EnemyEntity(this,e));
    else this.enemy = new EnemyEntity(this, this.bridge.map.enemy);
    this.combat = startCombat(this.bridge.readCharacter(), this.bridge.map);
    this.eve=new EveCompanion(this,this.combat.position,this.combat.facing,this.bridge.map.bounds??LEGACY_BOUNDS);
    this.game.canvas.dataset.raptorArt=hasRaptorArt(this)?'atlas':'missing';
    this.game.canvas.dataset.raptorAlertArt=hasRaptorAlert(this)?'atlas':'missing';
    this.game.canvas.dataset.raptorCombatArt=hasRaptorCombat(this)?'atlas':'missing';
    this.game.canvas.dataset.enemyPopulation=String(this.combat.population?.length??1);
    this.player.render(this.combat);
    this.enemy?.render(this.combat.enemy,this.combat.windupLeft);
    this.combat.population?.forEach((e,i)=>this.enemies[i]?.render(e.state,e.windup));
    this.bridge.onFrame?.(this.combat,this.cameraOrigin,this.targetAnchors());
    this.bridge.onCombat(this.combat);
    this.enemyMode = 'patrol';
    this.bridge.onEnemyMode('patrol');
    const canvas=this.game.canvas;
    const touchEve=()=>{if(this.ready&&!this.bridge.readPaused()&&this.combat&&this.combat.health.current>0)this.eve?.tap();};
    canvas.addEventListener('epoch-eve-tap',touchEve);
    this.events.once('shutdown',()=>{canvas.removeEventListener('epoch-eve-tap',touchEve);delete canvas.dataset.eveHitArea;delete canvas.dataset.eveTapCount;});
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      const world=this.cameras.main.getWorldPoint(pointer.x,pointer.y);
      const point = toWorldPoint(world.x,world.y,this.bridge.map.bounds);
      this.bridge.onInspect(point);
    });
    if(!this.circularTerrain||this.circularTerrain.complete())this.beginScan();
  }

  update(_time: number, delta: number) {
    if(!this.ready){
      if(!this.scanStarted){this.circularTerrain?.update(this.cameraOrigin);if(!this.circularTerrain||this.circularTerrain.complete())this.beginScan();return;}
      if(!this.combat||this.bridge.readPaused())return;
      const duration=this.bridge.reducedMotion?EVE_REDUCED_SCAN_DURATION:EVE_SCAN_DURATION;
      this.scanElapsed=this.bridge.readSkipEveScan?.()?duration:this.scanElapsed+Math.max(0,Math.min(delta,100));
      const progress=eveScanProgress(this.scanElapsed,duration);
      this.eve?.scan(this.combat.position,this.combat.facing,progress,delta);
      if(progress===1||this.scanElapsed-this.lastScanReport>=80){this.lastScanReport=this.scanElapsed;this.bridge.onEveScan?.(progress);}
      if(progress===1){this.game.canvas.dataset.eveScan='complete';this.eve?.publishHitArea(this.cameraOrigin);this.ready=true;this.bridge.onReady();}
      return;
    }
    if (!this.player || !this.combat || this.bridge.readPaused()) return;
    const before = this.combat;
    this.combat = stepCombat(before, this.bridge.readCharacter(), this.bridge.readDirections(), this.bridge.readActions(), delta, this.bridge.map);
    this.player.render(this.combat);
    const position = this.combat.position;
    const threats=this.combat.population?.map(e=>e.state)??[this.combat.enemy];
    const danger=threats.some(e=>enemyPhase(e)==='attack')?'attack':threats.some(enemyPreparing)?'alert':undefined;
    this.eve?.update(position,this.combat.facing,delta,this.combat.dodgeLeft>0,danger);
    this.bridge.onPosition(position);
    const mode = this.enemy?.render(this.combat.enemy, this.combat.windupLeft,delta,position)??this.combat.enemy.mode;
    this.combat.population?.forEach((e,i)=>this.enemies[i]?.render(e.state,e.windup,delta,position));
    for(const rock of this.rocks){const b=rock.art.getBounds();const target=occlusionAlpha(position,rock.footY,b);rock.art.setAlpha(Math.abs(rock.art.alpha-target)<.02?target:rock.art.alpha+(target-rock.art.alpha)*Math.min(1,delta/95));}
    this.cameraOrigin=followCamera(this.cameraOrigin,position,delta,this.bridge.map.bounds?.width,this.bridge.map.bounds?.height);
    this.syncCamera();
    this.eve?.publishHitArea(this.cameraOrigin);
    this.circularTerrain?.update(this.cameraOrigin);
    this.vegetation?.update(position,before.position,this.cameraOrigin,delta);
    this.bridge.onFrame?.(this.combat,this.cameraOrigin,this.targetAnchors());
    if (dodgeReady(before)!==dodgeReady(this.combat) || before.enemy.mode!==this.combat.enemy.mode || enemyPhase(before.enemy)!==enemyPhase(this.combat.enemy) || enemyOverlayVisible(before)!==enemyOverlayVisible(this.combat) || _time-this.lastHudUpdate>=100 || before.killCount!==this.combat.killCount || before.eventId !== this.combat.eventId || before.mastery !== this.combat.mastery || before.health !== this.combat.health || before.enemy.health !== this.combat.enemy.health) {this.lastHudUpdate=_time;this.bridge.onCombat(this.combat);}
    if (mode && mode !== this.enemyMode) { this.enemyMode = mode; this.bridge.onEnemyMode(mode); }
    const gathered = this.bridge.readGathered();
    const near = nearestResource(position, gathered, this.bridge.map.resources, this.bridge.map.obstacles,this.bridge.map.bounds)?.id ?? null;
    if (near !== this.previousNear || gathered !== this.previousGathered) {
      this.resources.forEach((resource) => resource.refresh(gathered.includes(resource.node.id), resource.node.id === near));
      if (near !== this.previousNear) this.bridge.onNearby(near);
      this.previousNear = near;
      this.previousGathered = gathered;
    }
  }
}
